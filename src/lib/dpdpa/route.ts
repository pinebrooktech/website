import "server-only";
import { record } from "@/lib/audit";
import { actorOf, currentUser } from "@/lib/session";
import { dpdpaViewer, mayOpenScan, type DpdpaViewer } from "./access";

export async function scanAccess(path: string, scanId: string, guestAllowed = false): Promise<{ viewer: DpdpaViewer } | Response> {
  const user = await currentUser();
  const viewer = user && !user.blocked ? dpdpaViewer(user) : null;
  if (!viewer || (viewer.tier === "guest" && !guestAllowed) || !(await mayOpenScan(viewer, scanId))) {
    await record(actorOf(user), "access.denied", path, { kind: "download", permission: "dpdpa.scan" });
    return new Response("Not allowed", { status: 403 });
  }
  return { viewer };
}
