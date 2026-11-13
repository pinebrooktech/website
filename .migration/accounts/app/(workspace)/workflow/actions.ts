"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { STAFF_DOMAIN, isStaff } from "@/lib/access";
import * as store from "@/lib/workflow/cards";
import { isHttpUrl, joinPeople, parseImport, sourceKind } from "@/lib/workflow/parse";
import { LIMITS, isColumn } from "@/lib/workflow/types";

export type Result = { error?: string; message?: string };

class Refusal extends Error {}

async function staff() {
  const user = (await auth())?.user;
  if (!user?.email || !isStaff(user.email)) throw new Refusal(`Only ${STAFF_DOMAIN} accounts can change the workflow.`);
  return { name: user.name || user.email, email: user.email };
}

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const cardId = (value: unknown) => (typeof value === "string" && /^PB-[0-9A-Z]{4}$/.test(value) ? value : null);

async function attempt(work: () => Promise<Result | void>): Promise<Result> {
  try {
    const result = (await work()) ?? {};
    if (!result.error) revalidatePath("/workflow");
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
    await store.addCards([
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
    return { message: `Added ${rows.length} ${rows.length === 1 ? "card" : "cards"} to To Do.` };
  });
}

export async function moveCard(id: unknown, col: unknown, before: unknown) {
  return attempt(async () => {
    await staff();
    const card = cardId(id);
    if (!card || !isColumn(col)) return { error: "That card cannot be moved there." };
    if (!(await store.moveCard(card, col, cardId(before)))) return { error: "That card was removed by someone else." };
  });
}

export async function setAssignees(id: unknown, assignees: unknown) {
  return attempt(async () => {
    await staff();
    const card = cardId(id);
    if (!card || !(await store.setAssignees(card, joinPeople(text(assignees, LIMITS.assignees * 2))))) {
      return { error: "That card was removed by someone else." };
    }
    return { message: "Assignees saved." };
  });
}

export async function removeCard(id: unknown) {
  return attempt(async () => {
    await staff();
    const card = cardId(id);
    if (card) await store.removeCard(card);
    return { message: "Card removed." };
  });
}
