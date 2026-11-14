import "server-only";
import { cache } from "react";
import { auth } from "@/auth";
import { can, isBlocked, type Permission } from "@/lib/access";
import { record, type AuditActor } from "@/lib/audit";
import { configured } from "@/lib/db";
import { ensureUser, touch, type User } from "@/lib/iam";
import { nameFromEmail } from "@/lib/signin";

export type Viewer = User & { blocked: boolean };

/**
 * The signed-in person, read from the database once per request, so a role change or a suspension
 * applies on their next click rather than at their next sign-in. Null when signed out.
 */
export const currentUser = cache(async (): Promise<Viewer | null> => {
  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email) return null;
  if (!configured) throw new Error("DATABASE_URL is not set");
  const { user, created } = await ensureUser(email, nameFromEmail(email));
  if (created) await record({ email, role: user.role }, "iam.user_created", email, { role: user.role, organisation: user.organisationName });
  await touch(email);
  return { ...user, blocked: isBlocked(email) || user.suspended };
});

export const actorOf = (user: Pick<User, "email" | "role"> | null): AuditActor => (user ? { email: user.email, role: user.role } : null);

export class Refusal extends Error {}

/** For server actions: the person, if they may do this. Refusals are logged. */
export async function requirePermission(permission: Permission, message = "You do not have access to that.") {
  const user = await currentUser();
  if (!user || user.blocked || !can(user.role, permission)) {
    await record(actorOf(user), "access.denied", permission, { kind: "action" });
    throw new Refusal(message);
  }
  return user;
}

/** For pages: whether the person may see this one. A refusal is logged with the path asked for. */
export async function pageAccess(permission: Permission, path: string) {
  const user = await currentUser();
  const allowed = Boolean(user && !user.blocked && can(user.role, permission));
  if (!allowed) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission });
  }
  return { user, allowed };
}
