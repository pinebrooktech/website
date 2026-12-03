import { getCache } from "@vercel/functions";
import type { CheckOutcome, Incident, MonitorConfig, MonitorData } from "./types";

// What the scheduled run needs between saves, kept in Vercel's Runtime Cache instead of Postgres so
// the database can sleep. A cache may lose anything at any time, and that is safe here: without a plan
// the run reads the database as it always did, and lost held results only thin out the response chart.

/** Minutes of routine results held back before they are saved anyway. 0 saves every run. */
const minutes = Number(process.env.UPTIME_SAVE_MINUTES ?? 360);
export const SAVE_EVERY_MS = Number.isFinite(minutes) && minutes > 0 ? minutes * 60_000 : 0;

export type Pending = { id: string; outcome: CheckOutcome };

export type Plan = {
  id: string;
  /** When the database was last written. */
  savedAt: number;
  /** The monitors to check, and enough of their state to tell a routine result from a change. */
  monitors: { config: MonitorConfig; state: Pick<MonitorData, "status" | "since" | "streak"> }[];
  open: Incident[];
};

const PLAN = "plan";
const PENDING = "pending";
const REVISION = "revision";
const TTL_SECONDS = 2 * 24 * 60 * 60;

type Store = Pick<ReturnType<typeof getCache>, "get" | "set" | "delete">;

// Off Vercel (next start, the tests) there is no Runtime Cache, and the package's own stand-in is one
// per route bundle, so the cron route and the pages would not see each other's entries. This one is shared.
const shared = ((globalThis as { __pinebrookUptime?: Map<string, string> }).__pinebrookUptime ??= new Map());
const local: Store = {
  get: async (key) => (shared.has(key) ? JSON.parse(shared.get(key)!) : null),
  set: async (key, value) => void shared.set(key, JSON.stringify(value)),
  delete: async (key) => void shared.delete(key),
};

const cache = (): Store => (process.env.VERCEL ? getCache({ namespace: "pinebrook-uptime" }) : local);

async function attempt<T>(work: () => Promise<T>, fallback: T) {
  try {
    return await work();
  } catch (error) {
    console.error("Uptime cache unavailable", error);
    return fallback;
  }
}

export async function readPlan() {
  if (!SAVE_EVERY_MS) return null;
  return attempt(async () => ((await cache().get(PLAN)) as Plan | null) ?? null, null);
}

/** Changes whenever a monitor is added, edited, paused, archived or removed. */
export const readRevision = () => attempt(async () => String((await cache().get(REVISION)) ?? ""), "");

export async function writePlan(plan: Plan) {
  if (!SAVE_EVERY_MS) return;
  await attempt(() => cache().set(PLAN, plan, { ttl: TTL_SECONDS }), undefined);
}

/** The monitors changed, so the next scheduled run reads them from the database again. */
export async function forgetPlan() {
  await attempt(async () => {
    await cache().set(REVISION, `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, { ttl: TTL_SECONDS });
    await cache().delete(PLAN);
  }, undefined);
}

export const readPending = () => attempt(async () => ((await cache().get(PENDING)) as Pending[] | null) ?? [], []);

/** False when the results could not be held, and so must be saved now. */
export async function addPending(entries: Pending[]) {
  return attempt(async () => {
    await cache().set(PENDING, [...(((await cache().get(PENDING)) as Pending[] | null) ?? []), ...entries], { ttl: TTL_SECONDS });
    return true;
  }, false);
}

/** Drops held results taken at or before `upTo`, which are saved now. */
export async function clearPending(upTo: number) {
  await attempt(async () => {
    const later = (((await cache().get(PENDING)) as Pending[] | null) ?? []).filter((entry) => entry.outcome.t > upTo);
    if (later.length) await cache().set(PENDING, later, { ttl: TTL_SECONDS });
    else await cache().delete(PENDING);
  }, undefined);
}
