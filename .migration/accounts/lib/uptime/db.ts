import { database } from "@/lib/db";

export { configured } from "@/lib/db";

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

alter table uptime_monitors add column if not exists archived boolean not null default false;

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

export const { query, transaction } = database(SCHEMA);
