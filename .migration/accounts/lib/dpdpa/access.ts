import "server-only";
import { isAdmin } from "@/lib/access";
import type { Viewer } from "@/lib/session";
import { allows } from "@/lib/session";
import type { Caller } from "./client";
import { runsByScan, type Run } from "./runs";

/**
 * Who is using the DPDPA scanner. Clients: scans and full reports, of their own organisation's history
 * only. The team: every scan and report. Everyone else ("guest") has no scanner; their readiness check is
 * a separate service (`ownsCheck`).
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
    caller: { email: user.email, admin: isAdmin(user.role) },
    tier,
    email: user.email,
    role: user.role,
    organisationId: tier === "client" ? user.organisationId : null,
    organisationName: tier === "client" ? user.organisationName : null,
  };
}

/** Whether a scan is in this person's history. */
export function owns(viewer: DpdpaViewer, run: Run | null | undefined) {
  if (!run) return false;
  if (viewer.tier === "team") return true;
  if (viewer.tier === "guest") return false;
  return run.kind === "scan" && (run.startedBy === viewer.email || Boolean(viewer.organisationId && run.organisationId === viewer.organisationId));
}

/** Whether a readiness check is the person's own. Nobody else opens it; the team reads it in Queries. */
export function ownsCheck(email: string, run: Run | null | undefined): run is Run {
  return Boolean(run && run.kind === "preview" && run.startedBy === email);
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

/** Readiness checks a person may run a day. Keeps its original variable name. */
export const READINESS_DAILY_LIMIT = limit(process.env.DPDPA_GUEST_DAILY_LIMIT, 3);
/** Scans a client organisation (or a client with none) may run a day. The team has no limit. */
export const CLIENT_DAILY_LIMIT = limit(process.env.DPDPA_CLIENT_DAILY_LIMIT, 10);
