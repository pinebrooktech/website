import "server-only";
import { record } from "@/lib/audit";
import { actorOf, currentUser } from "@/lib/session";
import { dpdpaViewer, mayOpenScan, type DpdpaViewer } from "./access";

/**
 * For download routes: the team for any scan, a client for scans in their own history. Guests and
 * everyone else get a 403, and the refusal is logged.
 */
export async function scanAccess(path: string, scanId: string): Promise<{ viewer: DpdpaViewer } | Response> {
  const user = await currentUser();
  const viewer = user && !user.blocked ? dpdpaViewer(user) : null;
  if (!viewer || viewer.tier === "guest" || !(await mayOpenScan(viewer, scanId))) {
    await record(actorOf(user), "access.denied", path, { kind: "download", permission: "dpdpa.scan" });
    return new Response("Not allowed", { status: 403 });
  }
  return { viewer };
}
