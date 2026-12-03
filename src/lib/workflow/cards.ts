import { randomInt } from "node:crypto";
import type { PoolClient } from "pg";
import { database } from "@/lib/db";
import { CARD_COLUMNS, doneCutoff, toCard, type CardRow } from "./rows";
import { DONE_WINDOW_DAYS, type Card, type Column } from "./types";

const SCHEMA = `
create table if not exists workflow_cards (
  id           text primary key,
  title        text not null,
  description  text not null default '',
  assignees    text not null default '',
  author       text not null default '',
  author_email text not null default '',
  source_url   text not null default '',
  source_kind  text not null default 'Manual',
  col          text not null default 'todo' check (col in ('backlog', 'todo', 'progress', 'done')),
  position     double precision not null,
  done_at      timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists workflow_cards_col on workflow_cards (col, position);
alter table workflow_cards add column if not exists archived_at timestamptz;
alter table workflow_cards add column if not exists archived_by text;
`;

const { query, transaction } = database(SCHEMA);

// Positions are assigned and reordered under this lock so two people moving cards at once cannot interleave.
const lock = (client: PoolClient) => client.query("select pg_advisory_xact_lock(hashtext('workflow_cards'))");

// $1 is the cutoff from doneCutoff(), so the board and its live query agree on what is hidden.
const OLD_DONE = `(col = 'done' and done_at < $1)`;
// Archived cards leave the board for everyone until someone restores them.
const HIDDEN = `(archived_at is not null or coalesce(${OLD_DONE}, false))`;

export async function listCardRows(cutoff = doneCutoff(DONE_WINDOW_DAYS)): Promise<{ rows: CardRow[]; hiddenDone: number }> {
  const [rows, [{ hidden }]] = await Promise.all([
    query<CardRow>(`select ${CARD_COLUMNS} from workflow_cards where not coalesce(${HIDDEN}, false) order by position, created_at, id`, [
      cutoff,
    ]),
    query<{ hidden: number }>(`select count(*)::int as hidden from workflow_cards where archived_at is null and ${OLD_DONE}`, [cutoff]),
  ]);
  return { rows, hiddenDone: hidden };
}

export async function listCards(): Promise<{ cards: Card[]; hiddenDone: number }> {
  const { rows, hiddenDone } = await listCardRows();
  return { cards: rows.map(toCard), hiddenDone };
}

export type Activity = { id: string; title: string; col: Column; updatedAt: number; author: string };

export async function recentCards(limit = 6): Promise<Activity[]> {
  return query<Activity>(
    `select id, title, col, author, (extract(epoch from updated_at) * 1000)::float8 as "updatedAt"
       from workflow_cards where not coalesce(${HIDDEN}, false) order by updated_at desc limit $2`,
    [doneCutoff(DONE_WINDOW_DAYS), limit],
  );
}

export type NewCard = {
  title: string;
  description: string;
  assignees: string;
  sourceUrl: string;
  sourceKind: string;
  author: string;
  authorEmail: string;
};

const newId = () =>
  `PB-${randomInt(36 ** 4)
    .toString(36)
    .padStart(4, "0")
    .toUpperCase()}`;

/** Appends cards to the end of To Do, in order. */
export async function addCards(cards: NewCard[]): Promise<string[]> {
  if (!cards.length) return [];
  const added: string[] = [];
  await transaction(async (client) => {
    await lock(client);
    const {
      rows: [{ top }],
    } = await client.query<{ top: number }>("select coalesce(max(position), 0)::float8 as top from workflow_cards where col = 'todo'");

    let pending = cards.map((card, index) => ({ ...card, position: top + index + 1 }));
    for (let attempt = 0; pending.length; attempt++) {
      if (attempt === 6) throw new Error("Could not allocate card ids");
      const ids = new Set<string>();
      const batch = pending.map((card) => {
        let id = newId();
        while (ids.has(id)) id = newId();
        ids.add(id);
        return { ...card, id };
      });
      const { rows } = await client.query<{ id: string }>(
        `insert into workflow_cards (id, title, description, assignees, author, author_email, source_url, source_kind, col, position)
         select v.id, v.title, v.description, v.assignees, v.author, v."authorEmail", v."sourceUrl", v."sourceKind", 'todo', v.position
           from jsonb_to_recordset($1::jsonb) as v(id text, title text, description text, assignees text, author text,
                "authorEmail" text, "sourceUrl" text, "sourceKind" text, position float8)
         on conflict (id) do nothing returning id`,
        [JSON.stringify(batch)],
      );
      // An id already taken by an older card leaves its row out; those rows go round again with new ids.
      const inserted = new Set(rows.map((row) => row.id));
      added.push(...batch.filter((card) => inserted.has(card.id)).map((card) => card.id));
      pending = batch.filter((card) => !inserted.has(card.id));
    }
  });
  return added;
}

/** Moves a card into a column, before another card or at the end. */
export async function moveCard(id: string, col: Column, beforeId: string | null) {
  let found = false;
  await transaction(async (client) => {
    await lock(client);
    const { rows: current } = await client.query<{ col: Column }>("select col from workflow_cards where id = $1 and archived_at is null", [id]);
    if (!current.length) return;
    found = true;

    const { rows: list } = await client.query<{ id: string; position: number }>(
      "select id, position from workflow_cards where col = $1 and id <> $2 order by position, created_at, id",
      [col, id],
    );
    const index = beforeId ? list.findIndex((card) => card.id === beforeId) : -1;
    const tooTight = index > 0 && list[index].position - list[index - 1].position < 1e-6;

    let position: number;
    if (index < 0) position = (list.at(-1)?.position ?? 0) + 1;
    else if (index === 0) position = list[0].position - 1;
    else position = (list[index - 1].position + list[index].position) / 2;

    await client.query(
      `update workflow_cards
          set position = $3, updated_at = now(),
              done_at = case when col = $2 then done_at when $2 = 'done' then now() else null end,
              col = $2
        where id = $1`,
      [id, col, position],
    );

    // Halving the gap between two cards runs out of precision after many moves to the same spot. Space the column out again.
    if (tooTight) {
      const order = list.map((card) => card.id);
      order.splice(index, 0, id);
      await client.query(
        "update workflow_cards w set position = v.ord from unnest($1::text[]) with ordinality as v(id, ord) where w.id = v.id",
        [order],
      );
    }
  });
  return found;
}

export async function editCard(id: string, change: { title: string; description: string; assignees: string; sourceUrl: string; sourceKind: string }) {
  const rows = await query<{ id: string }>(
    `update workflow_cards set title = $2, description = $3, assignees = $4, source_url = $5, source_kind = $6, updated_at = now()
     where id = $1 and archived_at is null returning id`,
    [id, change.title, change.description, change.assignees, change.sourceUrl, change.sourceKind],
  );
  return rows.length > 0;
}

/** Takes the card off the board. It keeps its column and place, so restoring puts it back where it was. */
export async function archiveCard(id: string, by: string) {
  const rows = await query<{ id: string }>(
    "update workflow_cards set archived_at = now(), archived_by = $2, updated_at = now() where id = $1 and archived_at is null returning id",
    [id, by],
  );
  return rows.length > 0;
}

export async function restoreCard(id: string) {
  const rows = await query<{ id: string }>(
    "update workflow_cards set archived_at = null, archived_by = null, updated_at = now() where id = $1 and archived_at is not null returning id",
    [id],
  );
  return rows.length > 0;
}

export type ArchivedCard = { id: string; title: string; col: Column; archivedAt: Date; archivedBy: string | null };

export async function listArchivedCards() {
  return query<ArchivedCard>(
    `select id, title, col, archived_at as "archivedAt", archived_by as "archivedBy"
       from workflow_cards where archived_at is not null order by archived_at desc limit 500`,
  );
}

export async function countArchivedCards() {
  const [row] = await query<{ n: number }>("select count(*)::int as n from workflow_cards where archived_at is not null");
  return row.n;
}

/** Deletes for good. Admins only: the action checks. */
export async function removeCard(id: string) {
  const rows = await query<{ title: string }>("delete from workflow_cards where id = $1 returning title", [id]);
  return rows[0]?.title ?? null;
}
