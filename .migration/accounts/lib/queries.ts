import "server-only";
import { database } from "@/lib/db";

// Every form that reaches PineBrook lands here: Connect requests from the Services pane on Home,
// guests' DPDPA readiness forms, and the website's forms through /api/queries. The whole submission
// is kept in `data`. Nothing here is sent anywhere else: no email, webhook or third-party service.
const db = database(`
  create table if not exists queries (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    source text not null,
    topic text not null default '',
    name text not null default '',
    email text not null default '',
    organisation text not null default '',
    phone text not null default '',
    message text not null default '',
    -- json, not jsonb, so the fields keep the order the form sent them in.
    data json not null default '{}'::json,
    submitted_by text,
    submitted_role text,
    status text not null default 'new',
    owner text not null default '',
    notes text not null default '',
    updated_at timestamptz not null default now(),
    updated_by text,
    archived_at timestamptz
  );
  create index if not exists queries_created on queries (created_at desc);
  create index if not exists queries_submitted_by on queries (submitted_by, id desc);
`);

export const QUERY_SOURCES = {
  services: "Services on Home",
  readiness: "DPDPA readiness form",
  website: "Website form",
} as const;
export type QuerySource = keyof typeof QUERY_SOURCES;
export const isSource = (value: unknown): value is QuerySource => typeof value === "string" && value in QUERY_SOURCES;

export const QUERY_STATUSES = [
  { value: "new", label: "New" },
  { value: "progress", label: "In progress" },
  { value: "answered", label: "Answered" },
  { value: "closed", label: "Closed" },
] as const;
export type QueryStatus = (typeof QUERY_STATUSES)[number]["value"];
export const isStatus = (value: unknown): value is QueryStatus => QUERY_STATUSES.some((status) => status.value === value);
export const statusLabel = (value: string) => QUERY_STATUSES.find((status) => status.value === value)?.label ?? value;

export type Query = {
  id: number;
  ref: string;
  createdAt: Date;
  source: QuerySource;
  topic: string;
  name: string;
  email: string;
  organisation: string;
  phone: string;
  message: string;
  data: Record<string, unknown>;
  submittedBy: string | null;
  submittedRole: string | null;
  status: QueryStatus;
  owner: string;
  notes: string;
  updatedAt: Date;
  updatedBy: string | null;
  archivedAt: Date | null;
};

type Row = {
  id: string;
  created_at: Date;
  source: string;
  topic: string;
  name: string;
  email: string;
  organisation: string;
  phone: string;
  message: string;
  data: Record<string, unknown> | null;
  submitted_by: string | null;
  submitted_role: string | null;
  status: string;
  owner: string;
  notes: string;
  updated_at: Date;
  updated_by: string | null;
  archived_at: Date | null;
};

export const refOf = (id: number) => `Q-${String(id).padStart(4, "0")}`;
/** "Q-0012", "q12" or "12" to 12. */
export const idOf = (ref: string) => {
  const match = /^(?:q-?)?(\d{1,12})$/i.exec(ref.trim());
  return match ? Number(match[1]) : null;
};

const fromRow = (row: Row): Query => ({
  id: Number(row.id),
  ref: refOf(Number(row.id)),
  createdAt: row.created_at,
  source: isSource(row.source) ? row.source : "website",
  topic: row.topic,
  name: row.name,
  email: row.email,
  organisation: row.organisation,
  phone: row.phone,
  message: row.message,
  data: row.data ?? {},
  submittedBy: row.submitted_by,
  submittedRole: row.submitted_role,
  status: isStatus(row.status) ? row.status : "new",
  owner: row.owner,
  notes: row.notes,
  updatedAt: row.updated_at,
  updatedBy: row.updated_by,
  archivedAt: row.archived_at,
});

export type NewQuery = {
  source: QuerySource;
  topic: string;
  name?: string;
  email?: string;
  organisation?: string;
  phone?: string;
  message?: string;
  data?: Record<string, unknown>;
  submittedBy?: string | null;
  submittedRole?: string | null;
};

const clip = (value: string | undefined, max: number) => (value ?? "").trim().slice(0, max);

export async function addQuery(input: NewQuery) {
  const [row] = await db.query<Row>(
    `insert into queries (source, topic, name, email, organisation, phone, message, data, submitted_by, submitted_role)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) returning *`,
    [
      input.source,
      clip(input.topic, 200),
      clip(input.name, 120),
      clip(input.email, 254).toLowerCase(),
      clip(input.organisation, 160),
      clip(input.phone, 40),
      clip(input.message, 5000),
      JSON.stringify(input.data ?? {}),
      input.submittedBy ?? null,
      input.submittedRole ?? null,
    ],
  );
  return fromRow(row);
}

export type QueryFilter = { view?: "open" | "all" | "archived" | QueryStatus; source?: QuerySource; search?: string };

/** Newest first, up to 200. Open means New and In progress. */
export async function listQueries(filter: QueryFilter = {}) {
  const where: string[] = [];
  const params: unknown[] = [];
  const view = filter.view ?? "open";
  if (view === "archived") where.push("archived_at is not null");
  else {
    where.push("archived_at is null");
    if (view === "open") where.push("status in ('new', 'progress')");
    else if (isStatus(view)) {
      params.push(view);
      where.push(`status = $${params.length}`);
    }
  }
  if (filter.source) {
    params.push(filter.source);
    where.push(`source = $${params.length}`);
  }
  const search = filter.search?.trim();
  if (search) {
    const id = idOf(search);
    params.push(`%${search.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    const like = `$${params.length}`;
    const byId = id ? ` or id = ${id}` : "";
    where.push(`(lower(topic || ' ' || name || ' ' || email || ' ' || organisation || ' ' || message || ' ' || data::text) like ${like}${byId})`);
  }
  const rows = await db.query<Row>(`select * from queries where ${where.join(" and ")} order by id desc limit 200`, params);
  return rows.map(fromRow);
}

export async function getQuery(id: number) {
  const [row] = await db.query<Row>("select * from queries where id = $1", [id]);
  return row ? fromRow(row) : null;
}

/** Counts for the filter tabs and the team's Home. */
export async function countQueries() {
  const [row] = await db.query<{ fresh: number; open: number; archived: number; total: number }>(
    `select count(*) filter (where archived_at is null and status = 'new')::int as fresh,
            count(*) filter (where archived_at is null and status in ('new', 'progress'))::int as open,
            count(*) filter (where archived_at is not null)::int as archived,
            count(*)::int as total
     from queries`,
  );
  return row;
}

/** What someone signed in has sent, for their own Home. Only the parts they wrote and the status. */
export async function listMine(email: string, limit = 5) {
  const rows = await db.query<Row>("select * from queries where submitted_by = $1 order by id desc limit $2", [email, limit]);
  return rows.map(fromRow);
}

export async function updateQuery(id: number, change: { status: QueryStatus; owner: string; notes: string }, by: string) {
  const [row] = await db.query<Row>(
    `update queries set status = $2, owner = $3, notes = $4, updated_at = now(), updated_by = $5
     where id = $1 and archived_at is null returning *`,
    [id, change.status, clip(change.owner, 254).toLowerCase(), clip(change.notes, 5000), by],
  );
  return row ? fromRow(row) : null;
}

export async function setQueryArchived(id: number, archived: boolean, by: string) {
  const rows = await db.query<{ id: string }>(
    `update queries set archived_at = ${archived ? "now()" : "null"}, updated_at = now(), updated_by = $2
     where id = $1 and archived_at is ${archived ? "null" : "not null"} returning id`,
    [id, by],
  );
  return rows.length > 0;
}

export async function deleteQuery(id: number) {
  const rows = await db.query<{ id: string }>("delete from queries where id = $1 returning id", [id]);
  return rows.length > 0;
}

/** Requests a person sent from Home in the last day, for the daily limit. */
export async function sentToday(email: string) {
  const [row] = await db.query<{ n: number }>(
    "select count(*)::int as n from queries where submitted_by = $1 and source = 'services' and created_at > now() - interval '1 day'",
    [email],
  );
  return row.n;
}

/** The website's privacy notice promises enquiries are deleted 90 days after they arrive. */
export const WEBSITE_RETENTION_DAYS = 90;

/** Deletes website enquiries past their retention period. Returns how many went. */
export async function purgeExpired() {
  const rows = await db.query<{ id: string }>(
    "delete from queries where source = 'website' and created_at < now() - make_interval(days => $1) returning id",
    [WEBSITE_RETENTION_DAYS],
  );
  return rows.length;
}

let lastPurge = 0;

/** At most once an hour per server instance: the pages and the intake call it, and the daily cron. */
export async function purgeIfDue(force = false) {
  if (!force && Date.now() - lastPurge < 60 * 60 * 1000) return 0;
  lastPurge = Date.now();
  return purgeExpired();
}
