import "server-only";
import type { Viewer } from "@/lib/session";
import { allows } from "@/lib/session";
import type { Caller } from "./client";
import { runsByScan, type Run } from "./runs";

/**
 * Three tiers. Guests: the readiness form and a preview by area of their own checks. Clients: scans
 * and full reports, of their own organisation's history only. The team: every scan and report.
 */
export type Tier = "guest" | "client" | "team";

export type DpdpaViewer = {
  caller: Caller;
  tier: Tier;
  email: string;
  role: Viewer["role"];
  organisationId: string | null;
  organisationName: string | null;
};

export function dpdpaViewer(user: Viewer): DpdpaViewer {
  const tier: Tier = allows(user, "dpdpa.all") ? "team" : allows(user, "dpdpa.scan") ? "client" : "guest";
  return {
    caller: { email: user.email, admin: user.role === "admin" },
    tier,
    email: user.email,
    role: user.role,
    organisationId: tier === "client" ? user.organisationId : null,
    organisationName: tier === "client" ? user.organisationName : null,
  };
}

/** Whether a run is in this person's history. */
export function owns(viewer: DpdpaViewer, run: Run | null | undefined) {
  if (!run) return false;
  if (viewer.tier === "team") return true;
  if (viewer.tier === "guest") return run.kind === "preview" && run.startedBy === viewer.email;
  return run.kind === "scan" && (run.startedBy === viewer.email || Boolean(viewer.organisationId && run.organisationId === viewer.organisationId));
}

/** Whether this person may open a report: the team any, a client only one from their own history. */
export async function mayOpenScan(viewer: DpdpaViewer, scanId: string) {
  if (viewer.tier === "team") return true;
  if (viewer.tier === "guest") return false;
  return owns(viewer, (await runsByScan([scanId])).get(scanId));
}

const limit = (value: string | undefined, fallback: number) => {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/** Readiness checks a guest may run a day. */
export const GUEST_DAILY_LIMIT = limit(process.env.DPDPA_GUEST_DAILY_LIMIT, 3);
/** Scans a client organisation (or a client with none) may run a day. The team has no limit. */
export const CLIENT_DAILY_LIMIT = limit(process.env.DPDPA_CLIENT_DAILY_LIMIT, 10);
