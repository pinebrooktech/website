import "server-only";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { database } from "@/lib/db";

// Every form that reaches PineBrook lands here: requests from the Services hub, DPDPA readiness forms
// and one-click help requests from checks and reports, and the website's forms through /api/inquire. The whole submission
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
  -- Where the request came from inside Accounts (a check or a report), when the person asked for
  -- help with it in one click, and the team's reply, which the person sees.
  alter table queries add column if not exists link text;
  alter table queries add column if not exists requested_at timestamptz;
  -- Website visitors are not signed in: they follow their enquiry with this token, which only they hold.
  alter table queries add column if not exists track text;
  alter table queries add column if not exists reply text not null default '';
  alter table queries add column if not exists replied_at timestamptz;
  alter table queries add column if not exists replied_by text;
  create index if not exists queries_created on queries (created_at desc);
  create index if not exists queries_link on queries (link, submitted_by);
  create index if not exists queries_submitted_by on queries (submitted_by, id desc);
`);

export const QUERY_SOURCES = {
  services: "Services",
  readiness: "DPDPA readiness",
  report: "DPDPA report",
  access: "Full access",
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
  /** The check or report inside Accounts this is about. */
  link: string | null;
  /** The token a website visitor follows their enquiry with. Never shown to the team. */
  track: string | null;
  /** When the person asked for help in one click. */
  requestedAt: Date | null;
  /** The team's answer, which the person sees with the status. */
  reply: string;
  repliedAt: Date | null;
  repliedBy: string | null;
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
  link: string | null;
  track: string | null;
  requested_at: Date | null;
  reply: string | null;
  replied_at: Date | null;
  replied_by: string | null;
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
  link: row.link,
  track: row.track,
  requestedAt: row.requested_at,
  reply: row.reply ?? "",
  repliedAt: row.replied_at,
  repliedBy: row.replied_by,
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
  link?: string | null;
  requested?: boolean;
  /** Give the enquiry a tracking token, for people who are not signed in. */
  tracked?: boolean;
};

const clip = (value: string | undefined, max: number) => (value ?? "").trim().slice(0, max);

export async function addQuery(input: NewQuery) {
  const [row] = await db.query<Row>(
    `insert into queries (source, topic, name, email, organisation, phone, message, data, submitted_by, submitted_role, link, track, requested_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, ${input.requested ? "now()" : "null"}) returning *`,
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
      input.link ?? null,
      input.tracked ? randomBytes(18).toString("base64url") : null,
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

export async function updateQuery(id: number, change: { status: QueryStatus; owner: string; notes: string; reply: string }, by: string) {
  const [row] = await db.query<Row>(
    `update queries set status = $2, owner = $3, notes = $4, updated_at = now(), updated_by = $5,
       replied_at = case when reply is distinct from $6 then (case when $6 = '' then null else now() end) else replied_at end,
       replied_by = case when reply is distinct from $6 then (case when $6 = '' then null else $5 end) else replied_by end,
       reply = $6
     where id = $1 and archived_at is null returning *`,
    [id, change.status, clip(change.owner, 254).toLowerCase(), clip(change.notes, 5000), by, clip(change.reply, 5000)],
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

/** Requests a person sent from the Services hub in the last day, for the daily limit. */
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

/** The person's own request about one check or report, if they sent one. */
export async function queryFor(link: string, email: string) {
  const [row] = await db.query<Row>("select * from queries where link = $1 and submitted_by = $2 order by id desc limit 1", [link, email]);
  return row ? fromRow(row) : null;
}

/** Requests linked to these checks or reports, newest first per link, for the team's lists. */
export async function queriesForLinks(links: string[]) {
  if (!links.length) return new Map<string, Query>();
  const rows = await db.query<Row>("select distinct on (link) * from queries where link = any($1) order by link, id desc", [links]);
  return new Map(rows.map((row) => [row.link!, fromRow(row)]));
}

/**
 * One click from a check or a report. The request already on file for it (a readiness form records
 * one) becomes a help request and goes back to New; otherwise a new one is made.
 */
export async function requestHelp(input: NewQuery & { link: string; submittedBy: string }) {
  const [existing] = await db.query<Row>("select * from queries where link = $1 and submitted_by = $2 order by id desc limit 1", [input.link, input.submittedBy]);
  if (!existing) return { query: await addQuery({ ...input, requested: true }), created: true };
  // The form's own answers stay; the results being asked about are added to them, in the order sent.
  const data = { ...(existing.data ?? {}), ...(input.data ?? {}) };
  const [row] = await db.query<Row>(
    `update queries set requested_at = now(), status = 'new', topic = $2, message = $3, data = $4, archived_at = null, updated_at = now(), updated_by = $5
     where id = $1 returning *`,
    [existing.id, clip(input.topic, 200), clip(input.message, 5000), JSON.stringify(data), input.submittedBy],
  );
  return { query: fromRow(row), created: false };
}

/** A website visitor's own enquiry, found by its reference and the token they were given. */
export async function trackedQuery(ref: string, track: string) {
  const id = idOf(ref);
  if (!id || !track) return null;
  const query = await getQuery(id);
  if (!query?.track || query.track.length !== track.length) return null;
  return timingSafeEqual(Buffer.from(query.track), Buffer.from(track)) ? query : null;
}
