import { runCheck } from "./check";
import { configured, query, transaction } from "./db";
import { type Pending, type Plan, SAVE_EVERY_MS, addPending, clearPending, forgetPlan, readPending, readPlan, readRevision, writePlan } from "./quiet";
import type { CheckOutcome, Incident, MonitorConfig, MonitorData, Result, Snapshot, Status } from "./types";

/** Checks in a row that must fail before a monitor changes state and an incident opens. */
export const CONFIRM_AFTER = 2;
const DAYS_KEPT = 90;
const PAST_INCIDENTS = 50;

export const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10);

const epoch = (column: string) => `(extract(epoch from ${column}) * 1000)::float8`;

type MonitorRow = {
  id: string;
  name: string;
  url: string;
  method: "GET" | "HEAD";
  expect: number | null;
  keyword: string;
  timeout_ms: number;
  slow_ms: number;
  public: boolean;
  paused: boolean;
  archived: boolean;
  created_at: number;
  status: Status;
  since: number;
  streak: number;
  last_at: number | null;
  last_result: Result | null;
  last_ms: number | null;
  last_detail: string | null;
};
type IncidentRow = {
  id: string;
  monitor_id: string;
  name: string;
  public: boolean;
  severity: "down" | "degraded";
  started_at: number;
  resolved_at: number | null;
};

const INCIDENT_COLUMNS = `id, monitor_id, name, public, severity, ${epoch("started_at")} as started_at, ${epoch("resolved_at")} as resolved_at`;

/**
 * What the pages show. Someone is looking, so the database is awake anyway: any checks the
 * scheduled runs were holding back are saved first, and the page is as fresh as the last run.
 */
export async function readSnapshot(): Promise<Snapshot> {
  if (!configured) return { monitors: [], incidents: [] };
  if ((await readPending()).length) await settle([]);
  return loadSnapshot();
}

async function loadSnapshot(): Promise<Snapshot> {

  const [monitorRows, dayRows, checkRows, incidentRows] = await Promise.all([
    query<MonitorRow>(
      `select id, name, url, method, expect, keyword, timeout_ms, slow_ms, public, paused, archived, status, streak, last_result, last_ms, last_detail,
              ${epoch("created_at")} as created_at, ${epoch("since")} as since, ${epoch("last_at")} as last_at
         from uptime_monitors order by created_at`,
    ),
    query<{ monitor_id: string; day: string; n: number; down: number; slow: number; ms: number }>(
      `select monitor_id, to_char(day, 'YYYY-MM-DD') as day, n, down, slow, ms::float8 as ms
         from uptime_days where day > current_date - ${DAYS_KEPT}`,
    ),
    query<{ monitor_id: string; t: number; ms: number; result: Result }>(
      `select monitor_id, ${epoch("at")} as t, ms, result from uptime_checks where at > now() - interval '24 hours' order by at`,
    ),
    query<IncidentRow>(
      `(select ${INCIDENT_COLUMNS} from uptime_incidents where resolved_at is null)
       union all
       (select ${INCIDENT_COLUMNS} from uptime_incidents where resolved_at is not null order by started_at desc limit ${PAST_INCIDENTS})
       order by started_at desc`,
    ),
  ]);
  const eventRows = incidentRows.length
    ? await query<{ incident_id: string; t: number; text: string }>(
        `select incident_id, ${epoch("at")} as t, text from uptime_events where incident_id = any($1) order by at, id`,
        [incidentRows.map((row) => row.id)],
      )
    : [];

  const monitors = monitorRows.map((row) => {
    const config: MonitorConfig = {
      id: row.id,
      name: row.name,
      url: row.url,
      method: row.method,
      expect: row.expect,
      keyword: row.keyword,
      timeoutMs: row.timeout_ms,
      slowMs: row.slow_ms,
      public: row.public,
      paused: row.paused,
      archived: row.archived,
      createdAt: row.created_at,
    };
    const data: MonitorData = {
      status: row.status,
      since: row.since,
      streak: row.streak,
      last:
        row.last_at && row.last_result
          ? { t: row.last_at, result: row.last_result, ms: row.last_ms ?? 0, detail: row.last_detail ?? "" }
          : null,
      recent: checkRows
        .filter((check) => check.monitor_id === row.id)
        .map((check) => [check.t, check.ms, check.result === "down" ? 0 : check.result === "up" ? 1 : 2]),
      days: Object.fromEntries(
        dayRows
          .filter((day) => day.monitor_id === row.id)
          .map((day) => [day.day, { n: day.n, down: day.down, slow: day.slow, ms: day.ms }]),
      ),
    };
    return { config, data };
  });

  const incidents: Incident[] = incidentRows.map((row) => ({
    id: row.id,
    monitorId: row.monitor_id,
    name: row.name,
    public: row.public,
    severity: row.severity,
    startedAt: row.started_at,
    resolvedAt: row.resolved_at,
    events: eventRows.filter((event) => event.incident_id === row.id).map(({ t, text }) => ({ t, text })),
  }));

  return { monitors, incidents };
}

export async function countMonitors() {
  const [row] = await query<{ count: number }>("select count(*)::int as count from uptime_monitors where not archived");
  return row.count;
}

export async function insertMonitor(config: MonitorConfig) {
  await query(
    `insert into uptime_monitors (id, name, url, method, expect, keyword, timeout_ms, slow_ms, public)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [config.id, config.name, config.url, config.method, config.expect, config.keyword, config.timeoutMs, config.slowMs, config.public],
  );
  await forgetPlan();
}

export async function setMonitorPaused(id: string, paused: boolean) {
  await query("update uptime_monitors set paused = $2 where id = $1", [id, paused]);
  await forgetPlan();
}

/** Changes what is checked. The monitor keeps its history and state; the next run checks the new settings. */
export async function updateMonitor(config: Omit<MonitorConfig, "paused" | "archived" | "createdAt">) {
  const rows = await query<{ id: string }>(
    `update uptime_monitors set name = $2, url = $3, method = $4, expect = $5, keyword = $6, timeout_ms = $7, slow_ms = $8, public = $9
     where id = $1 and not archived returning id`,
    [config.id, config.name, config.url, config.method, config.expect, config.keyword, config.timeoutMs, config.slowMs, config.public],
  );
  await forgetPlan();
  return rows.length > 0;
}

export async function setMonitorArchived(id: string, archived: boolean) {
  const rows = await query<{ id: string }>("update uptime_monitors set archived = $2 where id = $1 and archived <> $2 returning id", [id, archived]);
  await forgetPlan();
  return rows.length > 0;
}

/** Deletes the monitor and its check history for good. Admins only: the action checks. */
export async function removeMonitor(id: string) {
  const rows = await query<{ name: string }>("delete from uptime_monitors where id = $1 returning name", [id]);
  await forgetPlan();
  return rows[0]?.name ?? null;
}

export async function addNote(incidentId: string, text: string) {
  await query(
    `insert into uptime_events (incident_id, at, text)
     select id, now(), $2 from uptime_incidents where id = $1 and resolved_at is null`,
    [incidentId, text],
  );
}

function duration(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
}

type Alert = { kind: "opened" | "resolved"; incident: Incident; url: string };

export type Changes = {
  opened: Incident[];
  updated: Incident[];
  events: { incidentId: string; t: number; text: string }[];
  alerts: Alert[];
};

export const noChanges = (): Changes => ({ opened: [], updated: [], events: [], alerts: [] });

/** Folds one check into a monitor's state and opens, updates or resolves its incident. */
export function applyOutcome(config: MonitorConfig, data: MonitorData, outcome: CheckOutcome, incidents: Incident[], changes: Changes) {
  const { t, result, ms, detail } = outcome;
  data.last = outcome;

  const open = incidents.find((incident) => incident.monitorId === config.id && incident.resolvedAt === null);
  const setStatus = (status: Status) => {
    if (data.status !== status) data.since = t;
    data.status = status;
  };
  const note = (incident: Incident, text: string) => {
    incident.events.push({ t, text });
    changes.events.push({ incidentId: incident.id, t, text });
  };

  if (result === "up") {
    data.streak = 0;
    setStatus("up");
    if (open) {
      open.resolvedAt = t;
      note(open, `Recovered after ${duration(t - open.startedAt)}.`);
      changes.updated.push(open);
      changes.alerts.push({ kind: "resolved", incident: open, url: config.url });
    }
    return;
  }

  data.streak += 1;
  const severity = result === "down" ? "down" : "degraded";
  const reason =
    result === "down" ? detail : `Responding in ${ms.toLocaleString("en")} ms, over the ${config.slowMs.toLocaleString("en")} ms limit`;

  // The first check of a new monitor has no earlier state to hold on to.
  if (data.status === "pending") setStatus(severity);
  if (data.streak < CONFIRM_AFTER) return;

  setStatus(severity);
  if (!open) {
    const incident: Incident = {
      id: `${config.id}-${t.toString(36)}`,
      monitorId: config.id,
      name: config.name,
      public: config.public,
      severity,
      startedAt: t,
      resolvedAt: null,
      events: [],
    };
    note(incident, `${reason}. Failed ${CONFIRM_AFTER} checks in a row.`);
    incidents.unshift(incident);
    changes.opened.push(incident);
    changes.alerts.push({ kind: "opened", incident, url: config.url });
  } else if (open.severity !== severity) {
    open.severity = severity;
    note(open, severity === "down" ? `Now down. ${reason}.` : `Up again, but slow. ${reason}.`);
    changes.updated.push(open);
  }
}

async function sendAlerts(alerts: Alert[]) {
  const webhook = process.env.ALERT_WEBHOOK_URL;
  if (!webhook) return;
  await Promise.allSettled(
    alerts.map(({ kind, incident, url }) =>
      fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          text:
            kind === "opened"
              ? `${incident.name} is ${incident.severity}: ${incident.events[0].text} (${url})`
              : `${incident.name} recovered: ${incident.events.at(-1)?.text} (${url})`,
          event: kind,
          monitor: incident.name,
          url,
          severity: incident.severity,
          startedAt: new Date(incident.startedAt).toISOString(),
          resolvedAt: incident.resolvedAt ? new Date(incident.resolvedAt).toISOString() : null,
        }),
      }),
    ),
  );
}

const ts = (field: string) => `to_timestamp(${field} / 1000.0)`;

const tally = (outcomes: CheckOutcome[], changes: Changes) => ({
  checked: outcomes.length,
  up: outcomes.filter((outcome) => outcome.result === "up").length,
  slow: outcomes.filter((outcome) => outcome.result === "slow").length,
  down: outcomes.filter((outcome) => outcome.result === "down").length,
  opened: changes.alerts.filter((alert) => alert.kind === "opened").length,
  resolved: changes.alerts.filter((alert) => alert.kind === "resolved").length,
});

/** Checks every active monitor now and saves the results. Used when a person asks, so the database is awake anyway. */
export const runAllChecks = () => settle("check");

/**
 * The scheduled run. A serverless database sleeps only when nothing talks to it, and a run that
 * read and wrote every five minutes kept it awake around the clock. So this works from a plan held
 * in the cache, holds routine results back, and goes to the database only when a monitor changes
 * state, an incident opens or resolves, or the held results are SAVE_EVERY_MS old.
 */
export async function runScheduledChecks() {
  const plan = await readPlan();
  if (!plan) return runAllChecks();

  const outcomes = await Promise.all(plan.monitors.map(({ config }) => runCheck(config)));
  const fresh: Pending[] = plan.monitors.map(({ config }, index) => ({ id: config.id, outcome: outcomes[index] }));

  // A rehearsal against the plan. It only decides whether to save: settle() replays the same results on the database's own state.
  const changes = noChanges();
  let moved = false;
  plan.monitors.forEach(({ config, state }, index) => {
    const data: MonitorData = { ...state, last: null, recent: [], days: {} };
    applyOutcome(config, data, outcomes[index], plan.open, changes);
    if (data.status !== state.status) moved = true;
    Object.assign(state, { status: data.status, since: data.since, streak: data.streak });
  });

  const routine = !moved && changes.opened.length === 0 && changes.updated.length === 0 && Date.now() - plan.savedAt < SAVE_EVERY_MS;
  // A monitor added, edited or removed while the checks ran drops the plan, and this run must not put it back.
  if (routine && (await readPlan())?.id === plan.id && (await addPending(fresh))) {
    await writePlan(plan);
    return { ...tally(outcomes, changes), saved: false };
  }
  return settle(fresh);
}

/**
 * Saves held and new results in the order they happened. The database's state is the truth: results are
 * replayed on it, and one already saved (not newer than the monitor's last saved check) is skipped.
 */
async function settle(fresh: Pending[] | "check") {
  const [held, revision] = await Promise.all([readPending(), readRevision()]);
  const { monitors, incidents } = await loadSnapshot();
  const active = monitors.filter(({ config }) => !config.paused && !config.archived);
  const now: Pending[] =
    fresh === "check" ? (await Promise.all(active.map(({ config }) => runCheck(config)))).map((outcome, index) => ({ id: active[index].config.id, outcome })) : fresh;

  const byId = new Map(active.map((monitor) => [monitor.config.id, monitor]));
  const changes = noChanges();
  const applied: Pending[] = [];
  const touched = new Set<string>();
  for (const entry of [...held, ...now].sort((a, b) => a.outcome.t - b.outcome.t)) {
    const monitor = byId.get(entry.id);
    // Timestamps come back from Postgres as floats, so the saved one is rounded before comparing.
    if (!monitor || (monitor.data.last && entry.outcome.t <= Math.round(monitor.data.last.t))) continue;
    applyOutcome(monitor.config, monitor.data, entry.outcome, incidents, changes);
    applied.push(entry);
    touched.add(entry.id);
  }

  // An open incident whose monitor was paused or deleted can never recover on its own.
  const closedAt = Date.now();
  for (const incident of incidents) {
    if (incident.resolvedAt === null && !byId.has(incident.monitorId)) {
      incident.resolvedAt = closedAt;
      incident.events.push({ t: closedAt, text: "Closed because the monitor was paused, archived or removed." });
      changes.events.push({ incidentId: incident.id, t: closedAt, text: "Closed because the monitor was paused, archived or removed." });
      changes.updated.push(incident);
    }
  }

  const states = JSON.stringify(
    active
      .filter(({ config }) => touched.has(config.id))
      .map(({ config, data }) => ({
        id: config.id,
        status: data.status,
        since: data.since,
        streak: data.streak,
        t: data.last!.t,
        result: data.last!.result,
        ms: data.last!.ms,
        detail: data.last!.detail,
      })),
  );
  const samples = JSON.stringify(applied.map(({ id, outcome }) => ({ id, t: outcome.t, ms: outcome.ms, result: outcome.result })));
  const asIncidentRows = (list: Incident[]) =>
    JSON.stringify(
      list.map((incident) => ({
        id: incident.id,
        monitor_id: incident.monitorId,
        name: incident.name,
        public: incident.public,
        severity: incident.severity,
        started: incident.startedAt,
        resolved: incident.resolvedAt,
      })),
    );
  const STATE_SHAPE = "v(id text, status text, since float8, streak int, t float8, result text, ms int, detail text)";
  const INCIDENT_SHAPE = "v(id text, monitor_id text, name text, public boolean, severity text, started float8, resolved float8)";
  // Skips anything an overlapping run saved first, and any monitor deleted mid-run.
  const NEWER = `(m.last_at is null or ${ts("v.t")} > m.last_at)`;

  await transaction(async (client) => {
    // One save at a time, so the "newer than the last saved check" test below holds between overlapping runs.
    await client.query("select pg_advisory_xact_lock(hashtext('pinebrook.uptime.save'))");
    // Checks and their daily totals go in before the monitor's last_at moves, which is what NEWER compares against.
    await client.query(
      `with fresh as (
         insert into uptime_checks (monitor_id, at, ms, result)
         select v.id, ${ts("v.t")}, v.ms, v.result
           from jsonb_to_recordset($1::jsonb) as v(id text, t float8, ms int, result text)
           join uptime_monitors m on m.id = v.id
          where ${NEWER}
         returning monitor_id, at, ms, result
       )
       insert into uptime_days (monitor_id, day, n, down, slow, ms)
       select monitor_id, (at at time zone 'UTC')::date, count(*)::int, (count(*) filter (where result = 'down'))::int,
              (count(*) filter (where result = 'slow'))::int, coalesce(sum(ms) filter (where result <> 'down'), 0)
         from fresh group by 1, 2
       on conflict (monitor_id, day) do update
          set n = uptime_days.n + excluded.n, down = uptime_days.down + excluded.down, slow = uptime_days.slow + excluded.slow, ms = uptime_days.ms + excluded.ms`,
      [samples],
    );
    await client.query(
      `update uptime_monitors m
          set status = v.status, since = ${ts("v.since")}, streak = v.streak,
              last_at = ${ts("v.t")}, last_result = v.result, last_ms = v.ms, last_detail = v.detail
         from jsonb_to_recordset($1::jsonb) as ${STATE_SHAPE} where m.id = v.id and ${NEWER}`,
      [states],
    );
    // If an overlapping run already opened this monitor's incident, the unique index keeps the first one.
    await client.query(
      `insert into uptime_incidents (id, monitor_id, name, public, severity, started_at, resolved_at)
       select v.id, v.monitor_id, v.name, v.public, v.severity, ${ts("v.started")}, ${ts("v.resolved")}
         from jsonb_to_recordset($1::jsonb) as ${INCIDENT_SHAPE}
       on conflict do nothing`,
      [asIncidentRows(changes.opened)],
    );
    await client.query(
      `update uptime_incidents i set severity = v.severity, resolved_at = ${ts("v.resolved")}
         from jsonb_to_recordset($1::jsonb) as ${INCIDENT_SHAPE} where i.id = v.id`,
      [asIncidentRows(changes.updated)],
    );
    await client.query(
      `insert into uptime_events (incident_id, at, text)
       select v.incident_id, ${ts("v.t")}, v.text
         from jsonb_to_recordset($1::jsonb) as v(incident_id text, t float8, text text)
         join uptime_incidents i on i.id = v.incident_id`,
      [JSON.stringify(changes.events.map((event) => ({ incident_id: event.incidentId, t: event.t, text: event.text })))],
    );
    await client.query("delete from uptime_checks where at < now() - interval '7 days'");
    await client.query(`delete from uptime_days where day <= current_date - ${DAYS_KEPT}`);
  });

  // Held results up to here are saved. Later ones, from a run that overlapped this save, stay held.
  await clearPending(Math.max(0, ...[...held, ...now].map((entry) => entry.outcome.t)));
  const plan: Plan = {
    id: `${closedAt.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    savedAt: closedAt,
    monitors: active.map(({ config, data }) => ({ config, state: { status: data.status, since: data.since, streak: data.streak } })),
    open: incidents.filter((incident) => incident.resolvedAt === null).map((incident) => ({ ...incident, events: [] })),
  };
  // If the monitors changed while this ran, the snapshot is out of date and the next run must read them again.
  if ((await readRevision()) === revision) await writePlan(plan);
  await sendAlerts(changes.alerts);

  return { ...tally(now.map((entry) => entry.outcome), changes), saved: true };
}
