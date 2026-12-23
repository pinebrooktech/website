"use server";

import { randomBytes } from "node:crypto";
import { PACKS } from "@/lib/dpdpa/guest-content";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PLAN_NAME, domainOf, isPlan, staffDomain, type Plan } from "@/lib/access";
import { record } from "@/lib/audit";
import {
  createOrganisation,
  deleteOrganisation,
  findOrganisationByDomain,
  getOrganisation,
  listUsers,
  setOrganisationArchived,
  updateOrganisation,
  updateUser,
} from "@/lib/iam";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { normaliseEmail } from "@/lib/signin";
import { appPath } from "@/lib/paths";

const back = (query: Record<string, string>): never => redirect(appPath(`/organisations?${new URLSearchParams(query)}`));

async function run(work: () => Promise<string>) {
  let saved: string;
  try {
    saved = await work();
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  revalidatePath(appPath("/organisations"));
  revalidatePath(appPath("/members"));
  back({ saved: saved! });
}

const team = () => requirePermission("organisations.edit", "Only employees and admins can change organisations.");

async function details(form: FormData, except?: string) {
  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 120);
  if (!name) throw new Refusal("Give the organisation a name.");
  let domain: string | null = String(form.get("domain") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^@/, "");
  if (!domain) domain = null;
  else {
    if (!/^(?=.{3,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)) throw new Refusal("The email domain should look like example.com.");
    if (domain === staffDomain()) throw new Refusal(`${staffDomain()} is PineBrook's own domain. Its people are employees.`);
    const taken = await findOrganisationByDomain(domain, except);
    if (taken) throw new Refusal(`${domain} already belongs to ${taken.name}.`);
  }
  const contact = String(form.get("contact") ?? "").trim();
  const contactEmail = contact ? normaliseEmail(contact) : "";
  if (contactEmail === null) throw new Refusal("The contact should be an email address, or left empty.");
  const notes = String(form.get("notes") ?? "")
    .trim()
    .slice(0, 2000);
  const chosen = form.get("plan");
  const plan: Plan = isPlan(chosen) ? chosen : "full";
  const ticked = form.getAll("packs");
  const packs = PACKS.filter((pack) => ticked.includes(pack.slug)).map((pack) => pack.slug);
  return { name, domain, contactEmail, notes, plan, packs };
}

async function linkCustomers(id: string, domain: string | null, by: string) {
  if (!domain) return [];
  const found = (await listUsers()).filter((user) => user.account === "customer" && !user.organisationId && !user.fixed && domainOf(user.email) === domain);
  for (const customer of found) await updateUser(customer.email, { organisationId: id }, by);
  return found.map((customer) => customer.email);
}

export async function addOrganisation(form: FormData) {
  await run(async () => {
    const me = await team();
    const input = await details(form);
    const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "org";
    const id = `${slug}-${randomBytes(3).toString("hex")}`;
    await createOrganisation({ id, ...input, by: me.email });
    await record(actorOf(me), "org.created", id, { name: input.name, domain: input.domain });
    const linked = await linkCustomers(id, input.domain, me.email);
    for (const email of linked) await record(actorOf(me), "iam.organisation_changed", email, { from: null, to: id });
    return linked.length
      ? `Added ${input.name}. ${linked.length} ${linked.length === 1 ? "customer" : "customers"} from ${input.domain} joined it, on the ${PLAN_NAME[input.plan]} plan.`
      : `Added ${input.name}.`;
  });
}

export async function editOrganisation(form: FormData) {
  await run(async () => {
    const me = await team();
    const id = String(form.get("id") ?? "");
    const before = await getOrganisation(id);
    if (!before) throw new Refusal("That organisation no longer exists.");
    if (before.archivedAt) throw new Refusal("Restore the organisation before editing it.");
    const input = await details(form, id);
    await updateOrganisation(id, input);
    const changed = Object.fromEntries(
      (["name", "domain", "contactEmail", "notes", "plan", "packs"] as const)
        .filter((key) => String(before[key] ?? "") !== String(input[key] ?? ""))
        .map((key) => [key, { from: before[key], to: input[key] }]),
    );
    await record(actorOf(me), "org.updated", id, changed);
    const linked = input.domain !== before.domain ? await linkCustomers(id, input.domain, me.email) : [];
    for (const email of linked) await record(actorOf(me), "iam.organisation_changed", email, { from: null, to: id });
    return `Saved ${input.name}.`;
  });
}

export async function archiveOrganisation(form: FormData) {
  await run(async () => {
    const me = await team();
    const id = String(form.get("id") ?? "");
    const before = await getOrganisation(id);
    if (!before || !(await setOrganisationArchived(id, true))) throw new Refusal("That organisation is already archived or was deleted.");
    await record(actorOf(me), "org.archived", id, { name: before.name });
    return `Archived ${before.name}. Its customers keep their plan; new sign-ins from ${before.domain ?? "its domain"} start on the Free plan.`;
  });
}

export async function restoreOrganisation(form: FormData) {
  await run(async () => {
    const me = await team();
    const id = String(form.get("id") ?? "");
    const before = await getOrganisation(id);
    if (!before || !(await setOrganisationArchived(id, false))) throw new Refusal("That organisation is not archived any more.");
    await record(actorOf(me), "org.restored", id, { name: before.name });
    return `Restored ${before.name}.`;
  });
}

export async function removeOrganisation(form: FormData) {
  await run(async () => {
    const me = await requirePermission("delete", "Only admins can delete. Archive the organisation instead.");
    const id = String(form.get("id") ?? "");
    const before = await getOrganisation(id);
    if (!before) throw new Refusal("That organisation no longer exists.");
    const demoted = await deleteOrganisation(id, me.email);
    await record(actorOf(me), "org.deleted", id, { name: before.name, customersUnlinked: demoted });
    return demoted ? `Deleted ${before.name}. Its ${demoted} ${demoted === 1 ? "customer is" : "customers are"} on the Free plan now.` : `Deleted ${before.name}.`;
  });
}
