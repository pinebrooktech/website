"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import * as store from "@/lib/workflow/cards";
import { isHttpUrl, joinPeople, parseImport, sourceKind } from "@/lib/workflow/parse";
import { LIMITS, isColumn } from "@/lib/workflow/types";
import { appPath } from "@/lib/paths";

export type Result = { error?: string; message?: string };

async function staff() {
  const user = await requirePermission("workflow", "Only employees and admins can change the workflow.");
  return { name: user.name || user.email, email: user.email, actor: actorOf(user) };
}

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const cardId = (value: unknown) => (typeof value === "string" && /^PB-[0-9A-Z]{4}$/.test(value) ? value : null);

async function attempt(work: () => Promise<Result | void>): Promise<Result> {
  try {
    const result = (await work()) ?? {};
    if (!result.error) revalidatePath(appPath("/workflow"));
    return result;
  } catch (error) {
    if (error instanceof Refusal) return { error: error.message };
    console.error(error);
    return { error: "Could not save that change. Try again." };
  }
}

export async function createCard(input: { title?: unknown; description?: unknown; assignees?: unknown; url?: unknown }) {
  return attempt(async () => {
    const author = await staff();
    const title = text(input.title, LIMITS.title);
    const url = text(input.url, LIMITS.url + 1);
    if (!title) return { error: "Give the card a title." };
    if (url && !isHttpUrl(url)) return { error: "The source link must start with http:// or https://, or be left empty." };
    const [id] = await store.addCards([
      {
        title,
        description: text(input.description, LIMITS.description),
        assignees: joinPeople(text(input.assignees, LIMITS.assignees * 2)),
        sourceUrl: url,
        sourceKind: sourceKind(url, "Manual"),
        author: author.name,
        authorEmail: author.email,
      },
    ]);
    await record(author.actor, "workflow.card_created", id ?? title, { title });
    return { message: `Added “${title}” to To Do.` };
  });
}

export async function importCards(raw: unknown) {
  return attempt(async () => {
    const author = await staff();
    if (typeof raw !== "string" || raw.length > LIMITS.importChars) {
      return { error: "That is too much to import at once. Split it into smaller pastes." };
    }
    const rows = parseImport(raw);
    if (!rows.length) return { error: "Nothing to import yet. Paste at least one row or link." };
    if (rows.length > LIMITS.importRows)
      return { error: `Import up to ${LIMITS.importRows} rows at a time. This paste has ${rows.length}.` };
    await store.addCards(
      rows.map((row) => ({
        title: row.title,
        description: row.description,
        assignees: row.assignees,
        sourceUrl: row.url,
        sourceKind: sourceKind(row.url, "Excel"),
        author: author.name,
        authorEmail: author.email,
      })),
    );
    await record(author.actor, "workflow.cards_imported", null, { count: rows.length });
    return { message: `Added ${rows.length} ${rows.length === 1 ? "card" : "cards"} to To Do.` };
  });
}

export async function moveCard(id: unknown, col: unknown, before: unknown) {
  return attempt(async () => {
    const person = await staff();
    const card = cardId(id);
    if (!card || !isColumn(col)) return { error: "That card cannot be moved there." };
    if (!(await store.moveCard(card, col, cardId(before)))) return { error: "That card was removed by someone else." };
    await record(person.actor, "workflow.card_moved", card, { to: col });
  });
}

export async function editCard(id: unknown, input: { title?: unknown; description?: unknown; assignees?: unknown; url?: unknown }) {
  return attempt(async () => {
    const person = await staff();
    const card = cardId(id);
    const title = text(input.title, LIMITS.title);
    const url = text(input.url, LIMITS.url + 1);
    if (!card) return { error: "That card cannot be changed." };
    if (!title) return { error: "Give the card a title." };
    if (url && !isHttpUrl(url)) return { error: "The source link must start with http:// or https://, or be left empty." };
    const change = {
      title,
      description: text(input.description, LIMITS.description),
      assignees: joinPeople(text(input.assignees, LIMITS.assignees * 2)),
      sourceUrl: url,
      sourceKind: sourceKind(url, "Manual"),
    };
    if (!(await store.editCard(card, change))) return { error: "That card was archived or removed by someone else." };
    await record(person.actor, "workflow.card_edited", card, { title, assignees: change.assignees, url });
    return { message: "Card saved." };
  });
}

/** The team archives; the card leaves the board for everyone and can be restored. */
export async function archiveCard(id: unknown) {
  return attempt(async () => {
    const person = await staff();
    const card = cardId(id);
    if (!card || !(await store.archiveCard(card, person.email))) return { error: "That card was already archived or removed." };
    await record(person.actor, "workflow.card_archived", card);
    revalidatePath(appPath("/workflow/archived"));
    return { message: `Archived ${card}. Restore it from Archived cards.` };
  });
}

export async function restoreCard(form: FormData) {
  const card = cardId(form.get("id"));
  const result = await attempt(async () => {
    const person = await staff();
    if (!card || !(await store.restoreCard(card))) return { error: "That card is not archived any more." };
    await record(person.actor, "workflow.card_restored", card);
    return { message: `Restored ${card} to the board.` };
  });
  revalidatePath(appPath("/workflow/archived"));
  redirect(appPath(`/workflow/archived?${new URLSearchParams(result.error ? { error: result.error } : { saved: result.message ?? "" })}`));
}

/** Deleting is for admins only, here and everywhere else. */
export async function deleteCard(form: FormData) {
  const card = cardId(form.get("id"));
  const result = await attempt(async () => {
    const admin = await requirePermission("delete", "Only admins can delete. Archive the card instead.");
    const title = card ? await store.removeCard(card) : null;
    if (!title) return { error: "That card was already deleted." };
    await record(actorOf(admin), "workflow.card_deleted", card, { title });
    return { message: `Deleted ${card} for good.` };
  });
  revalidatePath(appPath("/workflow/archived"));
  redirect(appPath(`/workflow/archived?${new URLSearchParams(result.error ? { error: result.error } : { saved: result.message ?? "" })}`));
}

/** From the board's card panel: an admin may delete straight away. */
export async function deleteCardNow(id: unknown) {
  return attempt(async () => {
    const admin = await requirePermission("delete", "Only admins can delete. Archive the card instead.");
    const card = cardId(id);
    const title = card ? await store.removeCard(card) : null;
    if (!title) return { error: "That card was already deleted." };
    await record(actorOf(admin), "workflow.card_deleted", card, { title });
    return { message: `Deleted ${card} for good.` };
  });
}
