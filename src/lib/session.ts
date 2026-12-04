import "server-only";
import { cache } from "react";
import { auth } from "@/auth";
import { can, isBlocked, moduleOn, type ModuleState, type Permission } from "@/lib/access";
import { record, type AuditActor } from "@/lib/audit";
import { configured } from "@/lib/db";
import { ensureUser, touch, type User } from "@/lib/iam";
import { readModules } from "@/lib/modules";
import { nameFromEmail } from "@/lib/signin";

export type Viewer = User & {
  blocked: boolean;
  modules: ModuleState;
};

export const currentUser = cache(async (): Promise<Viewer | null> => {
  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email) return null;
  if (!configured) throw new Error("DATABASE_URL is not set");
  const modulesRead = readModules();
  modulesRead.catch(() => {});
  const { user, created } = await ensureUser(email, nameFromEmail(email));
  if (created) await record({ email, role: user.role }, "iam.user_created", email, { role: user.role, organisation: user.organisationName });
  const [modules] = await Promise.all([modulesRead, touch(email)]);
  return { ...user, blocked: isBlocked(email) || user.suspended, modules };
});

export const actorOf = (user: Pick<User, "email" | "role"> | null): AuditActor => (user ? { email: user.email, role: user.role } : null);

export class Refusal extends Error {}

export function allows(user: Viewer | null, permission: Permission) {
  return Boolean(user && !user.blocked && can(user.role, permission, user.modules));
}

const refusal = cache(() => ({ moduleOff: false }));
export const lastRefusal = () => refusal();

export async function requirePermission(permission: Permission, message = "You do not have access to that.") {
  const user = await currentUser();
  if (!user || !allows(user, permission)) {
    const off = Boolean(user && can(user.role, permission) && !moduleOn(user.modules, permission, user.role));
    await record(actorOf(user), "access.denied", permission, { kind: "action", ...(off ? { reason: "module off" } : {}) });
    throw new Refusal(off ? "That part of PineBrook Accounts is turned off." : message);
  }
  return user;
}

export async function pageAccess(permission: Permission, path: string) {
  const user = await currentUser();
  const allowed = allows(user, permission);
  if (!allowed) {
    const off = Boolean(user && !user.blocked && can(user.role, permission) && !moduleOn(user.modules, permission, user.role));
    refusal().moduleOff = off;
    await record(actorOf(user), "access.denied", path, { kind: "page", permission, ...(off ? { reason: "module off" } : {}) });
  }
  return { user, allowed };
}
