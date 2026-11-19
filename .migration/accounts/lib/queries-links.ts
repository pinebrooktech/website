import "server-only";
import type { Tier } from "@/lib/dpdpa/access";
import { runByJob } from "@/lib/dpdpa/runs";

// A request's link names what it is about inside Accounts: "check:<job id>" for a readiness check,
// "scan:<scan id>" for a full report. Each role opens it at its own address.

export const checkLink = (jobId: string) => `check:${jobId}`;
export const scanLink = (scanId: string) => `scan:${scanId}`;

/** Where this person opens the thing a request is about, or null if there is nothing to open. */
export async function hrefOf(link: string | null, tier: Tier): Promise<string | null> {
  if (!link) return null;
  const [kind, id] = [link.slice(0, link.indexOf(":")), link.slice(link.indexOf(":") + 1)];
  if (kind === "scan") return tier === "guest" ? null : `/dpdpa/scans/${encodeURIComponent(id)}`;
  if (kind === "check") {
    if (tier === "guest") return `/dpdpa?${new URLSearchParams({ check: id })}`;
    const run = await runByJob(id);
    return run?.scanId && tier === "team" ? `/dpdpa/scans/${encodeURIComponent(run.scanId)}` : tier === "team" ? `/dpdpa?${new URLSearchParams({ site: run?.site ?? "" })}` : null;
  }
  return null;
}
