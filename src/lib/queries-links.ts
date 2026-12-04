import "server-only";
import type { Tier } from "@/lib/dpdpa/access";
import { appPath } from "@/lib/paths";

export const checkLink = (jobId: string) => `check:${jobId}`;
export const scanLink = (scanId: string) => `scan:${scanId}`;
export const ACCESS_LINK = "access:full";

export function hrefOf(link: string | null, tier: Tier): string | null {
  if (!link) return null;
  const [kind, id] = [link.slice(0, link.indexOf(":")), link.slice(link.indexOf(":") + 1)];
  if (kind === "scan") return appPath(`/dpdpa/scans/${encodeURIComponent(id)}`);
  if (kind === "check") return tier === "team" ? null : appPath(`/readiness?${new URLSearchParams({ check: id })}`);
  return null;
}
