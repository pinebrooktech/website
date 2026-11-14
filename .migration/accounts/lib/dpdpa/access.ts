import "server-only";
import { can } from "@/lib/access";
import { getOrganisation } from "@/lib/iam";
import type { Viewer } from "@/lib/session";
import type { Caller } from "./client";

export type DpdpaViewer = {
  caller: Caller;
  /** Employees and admins: every scan, the full report, evidence, downloads and new scans. */
  full: boolean;
  /** For a client: their organisation's email domain, which decides which scans they see. */
  domain: string | null;
  organisationName: string | null;
};

export async function dpdpaViewer(user: Viewer): Promise<DpdpaViewer> {
  const full = can(user.role, "dpdpa.full");
  const organisation = !full && user.organisationId ? await getOrganisation(user.organisationId) : null;
  return {
    caller: { email: user.email, admin: user.role === "admin" },
    full,
    domain: organisation?.domain ?? null,
    organisationName: organisation?.name ?? null,
  };
}
