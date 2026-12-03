"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROLE_NAME, fixedRole, isAdmin, isRole, type Role } from "@/lib/access";
import { record } from "@/lib/audit";
import { addUser, countActiveAdmins, countActiveSupers, getOrganisation, getUser, removeUser, updateUser, type User } from "@/lib/iam";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { nameFromEmail, normaliseEmail } from "@/lib/signin";
import { appPath } from "@/lib/paths";

const back = (query: Record<string, string>): never => redirect(appPath(`/members?${new URLSearchParams(query)}`));

async function run(work: () => Promise<string>) {
  let saved: string;
  try {
    saved = await work();
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  revalidatePath(appPath("/members"));
  back({ saved: saved! });
}

const admin = () => requirePermission("members", "Only admins can change people and access.");

/** Only a super makes a super. The form never offers it to an admin, so a request for it is a doctored form, and is logged. */
async function mayGrant(me: User, role: Role, who: string) {
  if (role !== "super" || me.role === "super") return;
  await record(actorOf(me), "access.denied", who, { kind: "action", permission: "super role" });
  throw new Refusal("Only a super can make someone super.");
}

/** Only a super changes, suspends, reinstates or removes a super. Admins manage everyone below. The form never offers it to an admin, so an attempt is logged. */
async function mayManage(target: User, me: User) {
  if (target.role !== "super" || me.role === "super") return;
  await record(actorOf(me), "access.denied", target.email, { kind: "action", permission: "change a super" });
  throw new Refusal("Only a super can change a super.");
}

/**
 * Changes that would leave the workspace without someone to manage it are refused. `next` is the role the
 * person ends up with, or null when they are suspended or removed.
 */
async function guard(target: User, me: User, next: Role | null) {
  await mayManage(target, me);
  if (target.fixed) {
    const by = fixedRole(target.email) === "super" ? "SUPER_EMAILS" : "ADMIN_EMAILS";
    throw new Refusal(`${target.email} is ${ROLE_NAME[target.role].toLowerCase()} through ${by}, which the app cannot change.`);
  }
  const losesSuper = target.role === "super" && next !== "super";
  const losesAdmin = isAdmin(target.role) && (next === null || !isAdmin(next));
  if ((losesSuper || losesAdmin) && target.email === me.email) {
    const held = losesSuper ? "super" : "admin";
    throw new Refusal(`You cannot take away your own ${held} access. Ask another ${held}.`);
  }
  if (losesSuper && !target.suspended && (await countActiveSupers()) <= 1) throw new Refusal("There must always be at least one super.");
  if (losesAdmin && !target.suspended && (await countActiveAdmins()) <= 1) throw new Refusal("There must always be at least one admin.");
}

async function organisationFor(role: Role, value: FormDataEntryValue | null) {
  if (role !== "client") return null;
  const id = String(value ?? "");
  if (!id) return null;
  if (!(await getOrganisation(id))) throw new Refusal("That organisation no longer exists.");
  return id;
}

export async function addPerson(form: FormData) {
  await run(async () => {
    const me = await admin();
    const email = normaliseEmail(form.get("email"));
    const role = form.get("role");
    if (!email) throw new Refusal("Enter a valid email address.");
    if (!isRole(role)) throw new Refusal("Choose a role.");
    await mayGrant(me, role, email);
    const name =
      String(form.get("name") ?? "")
        .trim()
        .slice(0, 80) || nameFromEmail(email);
    const organisationId = await organisationFor(role, form.get("organisation"));
    if (!(await addUser({ email, name, role, organisationId, by: me.email }))) throw new Refusal(`${email} already has an account.`);
    await record(actorOf(me), "iam.user_added", email, { role, organisation: organisationId });
    return `Added ${email} as ${ROLE_NAME[role].toLowerCase()}. They can sign in with a code sent to that address.`;
  });
}

export async function changeAccess(form: FormData) {
  await run(async () => {
    const me = await admin();
    const target = await getUser(String(form.get("email") ?? ""));
    const role = form.get("role");
    if (!target) throw new Refusal("That person no longer has an account.");
    if (!isRole(role)) throw new Refusal("Choose a role.");
    await mayGrant(me, role, target.email);
    await guard(target, me, role);
    const organisationId = await organisationFor(role, form.get("organisation"));
    if (role === target.role && organisationId === target.organisationId) return `No change for ${target.email}.`;
    await updateUser(target.email, { role, organisationId }, me.email);
    if (role !== target.role) await record(actorOf(me), "iam.role_changed", target.email, { from: target.role, to: role });
    if (organisationId !== target.organisationId) {
      await record(actorOf(me), "iam.organisation_changed", target.email, { from: target.organisationId, to: organisationId });
    }
    return `${target.email} is now ${ROLE_NAME[role].toLowerCase()}.`;
  });
}

export async function setSuspended(form: FormData) {
  await run(async () => {
    const me = await admin();
    const target = await getUser(String(form.get("email") ?? ""));
    const suspend = form.get("suspend") === "true";
    if (!target) throw new Refusal("That person no longer has an account.");
    // Reinstating is as much a change to a super as suspending is.
    await mayManage(target, me);
    if (suspend) await guard(target, me, null);
    await updateUser(target.email, { suspended: suspend }, me.email);
    await record(actorOf(me), suspend ? "iam.suspended" : "iam.reinstated", target.email);
    return suspend ? `${target.email} is suspended and locked out at once.` : `${target.email} can sign in again.`;
  });
}

export async function removePerson(form: FormData) {
  await run(async () => {
    const me = await admin();
    const target = await getUser(String(form.get("email") ?? ""));
    if (!target) throw new Refusal("That person no longer has an account.");
    await guard(target, me, null);
    // A role switcher pinned by ADMIN_EMAILS is not "fixed", but the address is still set by the environment.
    if (fixedRole(target.email)) throw new Refusal(`That account is set by ${fixedRole(target.email) === "super" ? "SUPER_EMAILS" : "ADMIN_EMAILS"}.`);
    await removeUser(target.email);
    await record(actorOf(me), "iam.user_removed", target.email, { role: target.role });
    return `Removed ${target.email}. If they sign in again they start over with the default role.`;
  });
}
