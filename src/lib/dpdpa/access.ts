import "server-only";
import { hasFullReport, isAdmin } from "@/lib/access";
import type { Viewer } from "@/lib/session";
import { allows } from "@/lib/session";
import type { Caller } from "./client";
import { runsByScan, type Run } from "./runs";

export type Tier = "guest" | "client" | "team";

export type DpdpaViewer = {
  caller: Caller;
  tier: Tier;
  email: string;
  role: Viewer["role"];
  organisationId: string | null;
  organisationName: string | null;
  fullReport: boolean;
};

export function dpdpaViewer(user: Viewer): DpdpaViewer {
  const tier: Tier = allows(user, "dpdpa.all") ? "team" : user.role === "guest" ? "guest" : "client";
  return {
    caller: { email: user.email, admin: isAdmin(user.role) },
    tier,
    email: user.email,
    role: user.role,
    organisationId: tier === "client" ? user.organisationId : null,
    organisationName: tier === "client" ? user.organisationName : null,
    fullReport: hasFullReport(user.role, user.organisationPacks),
  };
}

export function owns(viewer: DpdpaViewer, run: Run | null | undefined) {
  if (!run) return false;
  if (viewer.tier === "team") return true;
  if (viewer.tier === "guest") return run.kind === "scan" && run.startedBy === viewer.email;
  return run.kind === "scan" && (run.startedBy === viewer.email || Boolean(viewer.organisationId && run.organisationId === viewer.organisationId));
}

export function ownsCheck(email: string, run: Run | null | undefined): run is Run {
  return Boolean(run && run.kind === "preview" && run.startedBy === email);
}

export async function mayOpenScan(viewer: DpdpaViewer, scanId: string) {
  if (viewer.tier === "team") return true;
  return owns(viewer, (await runsByScan([scanId])).get(scanId));
}

const limit = (value: string | undefined, fallback: number) => {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export const GUEST_FREE_SCANS = limit(process.env.DPDPA_GUEST_FREE_SCANS, 3);
