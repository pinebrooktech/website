import "server-only";
import { can } from "@/lib/access";
import { record } from "@/lib/audit";
import { actorOf, currentUser } from "@/lib/session";
import type { Caller } from "./client";

/** For download routes: the team only. Clients get no file of any kind, and the refusal is logged. */
export async function fullAccess(path: string): Promise<{ caller: Caller; email: string; role: string } | Response> {
  const user = await currentUser();
  if (!user || user.blocked || !can(user.role, "dpdpa.full")) {
    await record(actorOf(user), "access.denied", path, { kind: "download", permission: "dpdpa.full" });
    return new Response("Not allowed", { status: 403 });
  }
  return { caller: { email: user.email, admin: user.role === "admin" }, email: user.email, role: user.role };
}
