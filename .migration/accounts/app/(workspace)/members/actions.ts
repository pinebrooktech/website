"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROLE_NAME, isFixedAdmin, isRole, isSuperadmin, type Role } from "@/lib/access";
import { record } from "@/lib/audit";
import { addUser, countActiveAdmins, getOrganisation, getUser, removeUser, updateUser, type User } from "@/lib/iam";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { nameFromEmail, normaliseEmail } from "@/lib/signin";

const back = (query: Record<string, string>): never => redirect(`/members?${new URLSearchParams(query)}`);

async function run(work: () => Promise<string>) {
  let saved: string;
  try {
    saved = await work();
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  revalidatePath("/members");
  back({ saved: saved! });
}

const admin = () => requirePermission("members", "Only admins can change people and access.");

/** Changes that would leave someone unable to manage access are refused. */
async function guard(target: User, me: User, losesAdmin: boolean) {
  if (target.fixed) throw new Refusal(isSuperadmin(target.email) ? `${target.email} is the superadmin, which the app cannot change.` : `${target.email} is an admin through ADMIN_EMAILS, which the app cannot change.`);
  if (losesAdmin && target.email === me.email) throw new Refusal("You cannot take away your own admin access. Ask another admin.");
  if (losesAdmin && target.role === "admin" && !target.suspended && (await countActiveAdmins()) <= 1) {
    throw new Refusal("There must always be at least one admin.");
  }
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
    await guard(target, me, target.role === "admin" && role !== "admin");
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
    if (suspend) await guard(target, me, true);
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
    await guard(target, me, true);
    if (isFixedAdmin(target.email)) throw new Refusal(isSuperadmin(target.email) ? "That account is the superadmin." : "That account is set by ADMIN_EMAILS.");
    await removeUser(target.email);
    await record(actorOf(me), "iam.user_removed", target.email, { role: target.role });
    return `Removed ${target.email}. If they sign in again they start over with the default role.`;
  });
}
