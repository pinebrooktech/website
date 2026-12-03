export const COLUMNS = [
  { key: "backlog", name: "Backlog" },
  { key: "todo", name: "To Do" },
  { key: "progress", name: "In Progress" },
  { key: "done", name: "Done" },
] as const;

export type Column = (typeof COLUMNS)[number]["key"];

export const isColumn = (value: unknown): value is Column => COLUMNS.some((column) => column.key === value);

/** Done cards older than this drop off the board. They stay in the database. */
export const DONE_WINDOW_DAYS = 30;

export const LIMITS = { title: 140, description: 2000, assignees: 200, url: 2000, importRows: 500, importChars: 200_000 };

export type Card = {
  id: string;
  title: string;
  description: string;
  assignees: string[];
  author: string;
  sourceUrl: string;
  sourceKind: string;
  col: Column;
  position: number;
  doneAt: number | null;
};
