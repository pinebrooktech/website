"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { deleteQuery, getQuery, isStatus, refOf, setQueryArchived, updateQuery } from "@/lib/queries";
import { normaliseEmail } from "@/lib/signin";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { appPath } from "@/lib/paths";

/** Back to the list with the filters the form carried, and the result. */
function back(form: FormData, result: Record<string, string>): never {
  const keep = Object.fromEntries(["view", "source", "q"].map((key) => [key, String(form.get(`_${key}`) ?? "")]).filter(([, value]) => value));
  redirect(appPath(`/queries?${new URLSearchParams({ ...keep, ...result })}`));
}

async function run(form: FormData, work: (id: number) => Promise<string>) {
  let saved: string;
  try {
    const id = Number(form.get("id"));
    if (!Number.isInteger(id) || id <= 0) throw new Refusal("That query no longer exists.");
    saved = await work(id);
  } catch (error) {
    if (error instanceof Refusal) back(form, { error: error.message });
    throw error;
  }
  revalidatePath(appPath("/queries"));
  back(form, { saved: saved! });
}

const team = () => requirePermission("queries", "Only employees and admins can work on queries.");

export async function saveQuery(form: FormData) {
  await run(form, async (id) => {
    const me = await team();
    const before = await getQuery(id);
    if (!before) throw new Refusal("That query no longer exists.");
    if (before.archivedAt) throw new Refusal("Restore the query before changing it.");
    const status = String(form.get("status") ?? "");
    if (!isStatus(status)) throw new Refusal("Pick a status.");
    const ownerInput = String(form.get("owner") ?? "").trim();
    const owner = ownerInput ? normaliseEmail(ownerInput) : "";
    if (owner === null) throw new Refusal("The owner should be an email address, or left empty.");
    const notes = String(form.get("notes") ?? "").trim().slice(0, 5000);
    const reply = String(form.get("reply") ?? "").trim().slice(0, 5000);
    await updateQuery(id, { status, owner, notes, reply }, me.email);
    const changed = Object.fromEntries(
      (
        [
          ["status", before.status, status],
          ["owner", before.owner, owner],
          ["notes", before.notes ? "set" : "", notes ? "set" : ""],
          ["reply", before.reply ? "set" : "", reply ? "set" : ""],
        ] as const
      )
        .filter(([key, from, to]) => (key === "notes" ? before.notes !== notes : key === "reply" ? before.reply !== reply : from !== to))
        .map(([key, from, to]) => [key, { from, to }]),
    );
    await record(actorOf(me), "queries.updated", before.ref, changed);
    return `Saved ${before.ref}.`;
  });
}

export async function archiveQuery(form: FormData) {
  await run(form, async (id) => {
    const me = await team();
    if (!(await setQueryArchived(id, true, me.email))) throw new Refusal("That query is already archived or was deleted.");
    await record(actorOf(me), "queries.archived", refOf(id));
    return `Archived ${refOf(id)}.`;
  });
}

export async function restoreQuery(form: FormData) {
  await run(form, async (id) => {
    const me = await team();
    if (!(await setQueryArchived(id, false, me.email))) throw new Refusal("That query is not archived any more.");
    await record(actorOf(me), "queries.restored", refOf(id));
    return `Restored ${refOf(id)}.`;
  });
}

export async function removeQuery(form: FormData) {
  await run(form, async (id) => {
    const me = await requirePermission("delete", "Only admins can delete. Archive the query instead.");
    const before = await getQuery(id);
    if (!before || !(await deleteQuery(id))) throw new Refusal("That query no longer exists.");
    await record(actorOf(me), "queries.deleted", before.ref, { source: before.source, topic: before.topic });
    return `Deleted ${before.ref}.`;
  });
}
