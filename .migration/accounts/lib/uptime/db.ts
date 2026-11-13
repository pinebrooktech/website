import { Pool, type PoolClient } from "pg";

// Neon's Vercel integration sets DATABASE_URL to the pooled connection string.
const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

export const configured = Boolean(connectionString);

const SCHEMA = `
create table if not exists uptime_monitors (
  id          text primary key,
  name        text not null,
  url         text not null,
  method      text not null default 'GET',
  expect      integer,
  keyword     text not null default '',
  timeout_ms  integer not null default 10000,
  slow_ms     integer not null default 1000,
  public      boolean not null default false,
  paused      boolean not null default false,
  created_at  timestamptz not null default now(),
  status      text not null default 'pending',
  since       timestamptz not null default now(),
  streak      integer not null default 0,
  last_at     timestamptz,
  last_result text,
  last_ms     integer,
  last_detail text
);

create table if not exists uptime_checks (
  monitor_id text not null references uptime_monitors (id) on delete cascade,
  at         timestamptz not null,
  ms         integer not null,
  result     text not null
);
create index if not exists uptime_checks_monitor_at on uptime_checks (monitor_id, at desc);
create index if not exists uptime_checks_at on uptime_checks (at);

create table if not exists uptime_days (
  monitor_id text not null references uptime_monitors (id) on delete cascade,
  day        date not null,
  n          integer not null default 0,
  down       integer not null default 0,
  slow       integer not null default 0,
  ms         bigint not null default 0,
  primary key (monitor_id, day)
);

create table if not exists uptime_incidents (
  id          text primary key,
  monitor_id  text not null,
  name        text not null,
  public      boolean not null,
  severity    text not null,
  started_at  timestamptz not null,
  resolved_at timestamptz
);
create unique index if not exists uptime_incidents_one_open on uptime_incidents (monitor_id) where resolved_at is null;

create table if not exists uptime_events (
  id          bigint generated always as identity primary key,
  incident_id text not null references uptime_incidents (id) on delete cascade,
  at          timestamptz not null,
  text        text not null
);
create index if not exists uptime_events_incident on uptime_events (incident_id, at);
`;

type Cache = { pool?: Pool; ready?: Promise<unknown> };
const cache: Cache = ((globalThis as { __uptimeDb?: Cache }).__uptimeDb ??= {});

async function pool() {
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  cache.pool ??= new Pool({ connectionString, max: 4, idleTimeoutMillis: 10_000 });
  // Tables are created on first use, once per server instance.
  cache.ready ??= cache.pool.query(SCHEMA).catch((error) => {
    cache.ready = undefined;
    throw error;
  });
  await cache.ready;
  return cache.pool;
}

export async function query<Row>(text: string, params: unknown[] = []): Promise<Row[]> {
  const result = await (await pool()).query(text, params);
  return result.rows as Row[];
}

export async function transaction(work: (client: PoolClient) => Promise<void>) {
  const client = await (await pool()).connect();
  try {
    await client.query("begin");
    await work(client);
    await client.query("commit");
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
