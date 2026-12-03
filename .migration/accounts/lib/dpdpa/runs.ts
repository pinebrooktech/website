import "server-only";
import { ROLES, isTeam, type Role } from "@/lib/access";
import { database } from "@/lib/db";
import { ScannerError, getJob, getScan, type Caller } from "./client";
import type { ChildrenData, JobStatus, ReportView } from "./types";

// Every scan started from Accounts: who ran it, for which organisation, and its result once it
// finishes. The scanner keeps the reports; this table decides whose history a scan belongs to.
const db = database(`
  create table if not exists dpdpa_runs (
    job_id text primary key,
    scan_id text,
    kind text not null check (kind in ('scan', 'preview')),
    url text not null,
    site text not null,
    organisation_id text,
    organisation_name text,
    started_by text not null,
    started_role text not null,
    children_data text not null default 'unsure',
    answers jsonb not null default '{}'::jsonb,
    status text not null default 'queued',
    failure text,
    score integer,
    band text,
    counts jsonb,
    areas jsonb,
    created_at timestamptz not null default now(),
    finished_at timestamptz
  );
  create index if not exists dpdpa_runs_created on dpdpa_runs (created_at desc);
  create index if not exists dpdpa_runs_org on dpdpa_runs (organisation_id, created_at desc);
  create index if not exists dpdpa_runs_by on dpdpa_runs (started_by, created_at desc);
  create index if not exists dpdpa_runs_scan on dpdpa_runs (scan_id);
`);

export type RunKind = "scan" | "preview";

/** One area's state in a readiness preview. Never names a control or a finding. */
export type AreaBand = "work" | "mostly" | "ok" | "ask" | "none";
export type Areas = Record<string, { band: AreaBand; checks: number }>;

export type Run = {
  jobId: string;
  scanId: string | null;
  kind: RunKind;
  url: string;
  site: string;
  organisationId: string | null;
  organisationName: string | null;
  startedBy: string;
  startedRole: Role;
  childrenData: ChildrenData;
  answers: Record<string, string>;
  status: JobStatus;
  failure: string | null;
  score: number | null;
  band: string | null;
  counts: Record<string, number> | null;
  areas: Areas | null;
  createdAt: Date;
  finishedAt: Date | null;
};

type Row = {
  job_id: string;
  scan_id: string | null;
  kind: RunKind;
  url: string;
  site: string;
  organisation_id: string | null;
  organisation_name: string | null;
  started_by: string;
  started_role: Role;
  children_data: ChildrenData;
  answers: Record<string, string>;
  status: JobStatus;
  failure: string | null;
  score: number | null;
  band: string | null;
  counts: Record<string, number> | null;
  areas: Areas | null;
  created_at: Date;
  finished_at: Date | null;
};

const toRun = (row: Row): Run => ({
  jobId: row.job_id,
  scanId: row.scan_id,
  kind: row.kind,
  url: row.url,
  site: row.site,
  organisationId: row.organisation_id,
  organisationName: row.organisation_name,
  startedBy: row.started_by,
  startedRole: row.started_role,
  childrenData: row.children_data,
  answers: row.answers ?? {},
  status: row.status,
  failure: row.failure,
  score: row.score,
  band: row.band,
  counts: row.counts,
  areas: row.areas,
  createdAt: row.created_at,
  finishedAt: row.finished_at,
});

export const isRunning = (run: Pick<Run, "status">) => run.status === "queued" || run.status === "running";

export const siteOf = (url: string) => {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
};

export async function addRun(run: {
  jobId: string;
  kind: RunKind;
  url: string;
  organisationId: string | null;
  organisationName: string | null;
  startedBy: string;
  startedRole: Role;
  childrenData: ChildrenData;
  answers?: Record<string, string>;
  status: JobStatus;
}) {
  await db.query(
    `insert into dpdpa_runs (job_id, kind, url, site, organisation_id, organisation_name, started_by, started_role, children_data, answers, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) on conflict (job_id) do nothing`,
    [
      run.jobId,
      run.kind,
      run.url,
      siteOf(run.url),
      run.organisationId,
      run.organisationName,
      run.startedBy,
      run.startedRole,
      run.childrenData,
      JSON.stringify(run.answers ?? {}),
      run.status,
    ],
  );
}

export type RunFilter = {
  kind?: RunKind;
  /** A client's history: their organisation's runs, and any they started themselves. */
  organisationId?: string | null;
  email?: string;
  /** The team's organisation filter. "none" is runs for no organisation. */
  organisation?: string;
  site?: string;
  limit?: number;
};

export async function listRuns(filter: RunFilter = {}): Promise<Run[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  const add = (value: unknown) => {
    params.push(value);
    return `$${params.length}`;
  };
  if (filter.kind) where.push(`kind = ${add(filter.kind)}`);
  if (filter.email !== undefined) {
    where.push(
      filter.organisationId
        ? `(organisation_id = ${add(filter.organisationId)} or started_by = ${add(filter.email)})`
        : `started_by = ${add(filter.email)}`,
    );
  }
  if (filter.organisation === "none") where.push("organisation_id is null");
  else if (filter.organisation) where.push(`organisation_id = ${add(filter.organisation)}`);
  if (filter.site) where.push(`site like ${add(`%${filter.site.toLowerCase().replace(/[%_\\]/g, "\\$&")}%`)}`);
  const rows = await db.query<Row>(
    `select * from dpdpa_runs ${where.length ? `where ${where.join(" and ")}` : ""} order by created_at desc limit ${add(filter.limit ?? 50)}`,
    params,
  );
  return rows.map(toRun);
}

/** Stores a preview's areas when they come from the answers alone. */
export async function saveAreas(jobId: string, areas: Areas) {
  await db.query("update dpdpa_runs set areas = $2, finished_at = now() where job_id = $1", [jobId, JSON.stringify(areas)]);
}

export async function runByJob(jobId: string) {
  const rows = await db.query<Row>("select * from dpdpa_runs where job_id = $1", [jobId]);
  return rows[0] ? toRun(rows[0]) : null;
}

export async function runsByScan(scanIds: string[]) {
  if (!scanIds.length) return new Map<string, Run>();
  const rows = await db.query<Row>("select * from dpdpa_runs where scan_id = any($1)", [scanIds]);
  return new Map(rows.map((row) => [row.scan_id!, toRun(row)]));
}

/** Runs started today (in UTC) by a person or for an organisation, for the daily limits. */
export async function runsToday(kind: RunKind, who: { email: string; organisationId?: string | null }) {
  const [row] = await db.query<{ n: number }>(
    `select count(*)::int as n from dpdpa_runs
     where kind = $1 and created_at >= date_trunc('day', now()) and status <> 'failed'
       and (started_by = $2 or ($3::text is not null and organisation_id = $3))`,
    [kind, who.email, who.organisationId ?? null],
  );
  return row?.n ?? 0;
}

/** What a client has used this month, for usage-based pricing: their organisation's scans and their own readiness checks. */
export async function usageThisMonth(who: { email: string; organisationId: string | null }) {
  const [row] = await db.query<{ scans: number; checks: number }>(
    `select count(*) filter (where kind = 'scan')::int as scans, count(*) filter (where kind = 'preview')::int as checks
     from dpdpa_runs
     where created_at >= date_trunc('month', now()) and status <> 'failed'
       and (started_by = $1 or ($2::text is not null and organisation_id = $2))`,
    [who.email, who.organisationId],
  );
  return row ?? { scans: 0, checks: 0 };
}

/** Every scan this person has started, for the guest's free allowance. Failed scans do not count. */
export async function scansUsed(email: string) {
  const [row] = await db.query<{ n: number }>("select count(*)::int as n from dpdpa_runs where kind = 'scan' and started_by = $1 and status <> 'failed'", [email]);
  return row?.n ?? 0;
}

export async function monthCounts() {
  const [row] = await db.query<{ scans: number; running: number; client: number; team: number }>(
    `select
       count(*) filter (where kind = 'scan')::int as scans,
       count(*) filter (where status in ('queued', 'running'))::int as running,
       count(*) filter (where kind = 'scan' and started_role = 'client')::int as client,
       count(*) filter (where kind = 'scan' and started_role = any($1))::int as team
     from dpdpa_runs where kind = 'scan' and created_at >= date_trunc('month', now())`,
    [ROLES.filter(isTeam)],
  );
  return row ?? { scans: 0, running: 0, client: 0, team: 0 };
}

/** The areas of a guest preview, from the report and the guest's answers. Nothing finer than an area leaves here. */
export function areasOf(view: ReportView, childrenAnswer: ChildrenData): Areas {
  const areas: Areas = {};
  for (const result of view.report.results) {
    const category = view.controls[result.control_id]?.category ?? "other";
    const area = (areas[category] ??= { band: "ok", checks: 0 });
    area.checks += 1;
    const rank = { ok: 0, none: 0, ask: 1, mostly: 2, work: 3 } as const;
    const next: AreaBand =
      result.status === "GAP" ? "work" : result.status === "UNCLEAR" ? "mostly" : result.status === "NOT_ASSESSABLE" ? "ask" : "ok";
    if (rank[next] > rank[area.band]) area.band = next;
  }
  // The scan cannot see whether children use a site, so the guest's own answer decides an unresolved children's area.
  if (areas.children?.band === "ask") areas.children.band = childrenAnswer === "no" ? "ok" : "ask";
  return areas;
}

/**
 * Brings unfinished runs up to date with the scanner. A run that has finished gets its scan id and,
 * once, its result: the score and counts for history lists, and the areas for a guest preview.
 */
export async function syncRuns(caller: Caller, runs: Run[], max = 6) {
  const pending = runs
    .filter((run) => !run.jobId.startsWith("answers-"))
    .filter((run) => isRunning(run) || (run.status === "complete" && run.score === null && run.counts === null))
    .slice(0, max);
  await Promise.all(
    pending.map(async (run) => {
      try {
        const job = await getJob(caller, run.jobId);
        run.status = job.status;
        run.failure = job.failure;
        run.scanId = job.scan_id;
        if (job.status === "complete" && job.scan_id) {
          const view = await getScan(caller, job.scan_id);
          const counts: Record<string, number> = {};
          for (const result of view.report.results) counts[result.status] = (counts[result.status] ?? 0) + 1;
          run.score = view.report.overall_score;
          run.band = view.band;
          run.counts = counts;
          run.areas = areasOf(view, run.childrenData);
        }
        await db.query(
          `update dpdpa_runs set status = $2, failure = $3, scan_id = $4, score = $5, band = $6, counts = $7, areas = $8,
             finished_at = case when $2 in ('complete', 'failed', 'cancelled') then coalesce(finished_at, now()) else null end
           where job_id = $1`,
          [run.jobId, run.status, run.failure, run.scanId, run.score, run.band, run.counts ? JSON.stringify(run.counts) : null, run.areas ? JSON.stringify(run.areas) : null],
        );
      } catch (error) {
        if (!(error instanceof ScannerError)) throw error;
        // A job the scanner no longer knows will not finish.
        if (error.status === 404 && isRunning(run)) {
          run.status = "failed";
          run.failure = "scan_error";
          await db.query("update dpdpa_runs set status = 'failed', failure = 'scan_error', finished_at = now() where job_id = $1", [run.jobId]);
        }
      }
    }),
  );
  return runs;
}
