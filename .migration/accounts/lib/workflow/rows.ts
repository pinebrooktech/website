import { splitPeople } from "./parse";
import type { Card, Column } from "./types";

/** A workflow_cards row as node-postgres and the Realtime client both read it. */
export type CardRow = {
  id: string;
  title: string;
  description: string;
  assignees: string;
  author: string;
  source_url: string;
  source_kind: string;
  col: Column;
  position: number;
  done_at: Date | string | null;
};

export const CARD_COLUMNS = "id, title, description, assignees, author, source_url, source_kind, col, position, done_at";

export function toCard(row: CardRow): Card {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    assignees: splitPeople(row.assignees),
    author: row.author,
    sourceUrl: row.source_url,
    sourceKind: row.source_kind,
    col: row.col,
    position: Number(row.position),
    doneAt: row.done_at === null ? null : new Date(row.done_at).getTime(),
  };
}

const DAY = 86_400_000;

/** Done cards finished before this drop off the board. Rounded to the UTC day so a live query renews with the same parameters all day. */
export function doneCutoff(days: number, now = Date.now()) {
  return new Date(Math.floor(now / DAY) * DAY - days * DAY);
}
