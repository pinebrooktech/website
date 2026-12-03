import "server-only";
import type { Tier } from "@/lib/dpdpa/access";
import { appPath } from "@/lib/paths";

// A request's link names what it is about inside Accounts: "check:<job id>" for a readiness check,
// "scan:<scan id>" for a full report. The person who sent it opens it at its own address; the team
// reads a readiness check's answers in Queries itself, so it has nothing to open.

export const checkLink = (jobId: string) => `check:${jobId}`;
export const scanLink = (scanId: string) => `scan:${scanId}`;
/** A guest's request to become a client. Nothing to open: the team answers it in Queries. */
export const ACCESS_LINK = "access:full";

/** Where this person opens the thing a request is about, or null if there is nothing to open. */
export function hrefOf(link: string | null, tier: Tier): string | null {
  if (!link) return null;
  const [kind, id] = [link.slice(0, link.indexOf(":")), link.slice(link.indexOf(":") + 1)];
  if (kind === "scan") return appPath(`/dpdpa/scans/${encodeURIComponent(id)}`);
  if (kind === "check") return tier === "team" ? null : appPath(`/readiness?${new URLSearchParams({ check: id })}`);
  return null;
}
