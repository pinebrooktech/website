"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PACKS } from "@/lib/dpdpa/guest-content";
import { ACCOUNT_NAME, PLAN_NAME, ROLE_NAME, fixedRole, isAccountType, isAdmin, isPlan, type AccountType } from "@/lib/access";
import { record } from "@/lib/audit";
import { addUser, countActiveAdmins, countActiveSupers, getOrganisation, getUser, removeUser, setOrganisationPlanPacks, updateUser, type User } from "@/lib/iam";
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

async function mayGrant(me: User, role: AccountType, who: string) {
  if (role !== "super" || me.role === "super") return;
  await record(actorOf(me), "access.denied", who, { kind: "action", permission: "super role" });
  throw new Refusal("Only a super can make someone super.");
}

async function mayManage(target: User, me: User) {
  if (target.role !== "super" || me.role === "super") return;
  await record(actorOf(me), "access.denied", target.email, { kind: "action", permission: "change a super" });
  throw new Refusal("Only a super can change a super.");
}

async function guard(target: User, me: User, next: AccountType | null) {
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

async function organisationFor(role: AccountType, value: FormDataEntryValue | null) {
  if (role !== "customer") return null;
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
    if (!isAccountType(role)) throw new Refusal("Choose a role.");
    await mayGrant(me, role, email);
    const name =
      String(form.get("name") ?? "")
        .trim()
        .slice(0, 80) || nameFromEmail(email);
    const organisationId = await organisationFor(role, form.get("organisation"));
    if (!(await addUser({ email, name, role, organisationId, by: me.email }))) throw new Refusal(`${email} already has an account.`);
    await record(actorOf(me), "iam.user_added", email, { role, organisation: organisationId });
    return `Added ${email} as ${ACCOUNT_NAME[role].toLowerCase()}. They can sign in with a code sent to that address.`;
  });
}

export async function changeAccess(form: FormData) {
  await run(async () => {
    const me = await admin();
    const target = await getUser(String(form.get("email") ?? ""));
    const role = form.get("role");
    if (!target) throw new Refusal("That person no longer has an account.");
    if (!isAccountType(role)) throw new Refusal("Choose a role.");
    await mayGrant(me, role, target.email);
    await guard(target, me, role);
    const organisationId = await organisationFor(role, form.get("organisation"));
    if (role === target.account && organisationId === target.organisationId) return `No change for ${target.email}.`;
    await updateUser(target.email, { role, organisationId }, me.email);
    if (role !== target.account) await record(actorOf(me), "iam.role_changed", target.email, { from: target.account, to: role });
    if (organisationId !== target.organisationId) {
      await record(actorOf(me), "iam.organisation_changed", target.email, { from: target.organisationId, to: organisationId });
    }
    return `${target.email} is now ${ACCOUNT_NAME[role].toLowerCase()}.`;
  });
}

export async function setSuspended(form: FormData) {
  await run(async () => {
    const me = await admin();
    const target = await getUser(String(form.get("email") ?? ""));
    const suspend = form.get("suspend") === "true";
    if (!target) throw new Refusal("That person no longer has an account.");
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
    if (fixedRole(target.email)) throw new Refusal(`That account is set by ${fixedRole(target.email) === "super" ? "SUPER_EMAILS" : "ADMIN_EMAILS"}.`);
    await removeUser(target.email);
    await record(actorOf(me), "iam.user_removed", target.email, { role: target.role });
    return `Removed ${target.email}. If they sign in again they start over with the default role.`;
  });
}

export async function changePlan(form: FormData) {
  await run(async () => {
    const me = await admin();
    const id = String(form.get("organisation") ?? "");
    const before = await getOrganisation(id);
    if (!before) throw new Refusal("That organisation no longer exists.");
    if (before.archivedAt) throw new Refusal("Restore the organisation before changing its plan.");
    const chosen = form.get("plan");
    if (!isPlan(chosen)) throw new Refusal("Choose a plan.");
    const ticked = form.getAll("packs");
    const packs = PACKS.filter((pack) => ticked.includes(pack.slug)).map((pack) => pack.slug);
    if (before.plan === chosen && before.packs.join() === packs.join()) return `No change for ${before.name}.`;
    await setOrganisationPlanPacks(id, chosen, packs);
    await record(actorOf(me), "org.updated", id, {
      plan: { from: before.plan, to: chosen },
      packs: { from: before.packs, to: packs },
    });
    return `Saved the plan for ${before.name}: ${PLAN_NAME[chosen]}.`;
  });
}
