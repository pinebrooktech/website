import "server-only";
import { randomUUID } from "node:crypto";
import { addIndex, database } from "@/lib/db";
import { SCOPE, type Scope } from "./assessment-checks";
import { isProgress, isStatus, type Answer } from "./assessment-score";

const db = database(`
  create table if not exists dpdpa_assessments (
    id text primary key,
    organisation_id text not null references organisations (id) on delete cascade,
    assessor text not null,
    started_on date not null,
    due_on date,
    scope jsonb not null default '{}'::jsonb,
    shared_at timestamptz,
    created_by text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    updated_by text
  );
  create table if not exists dpdpa_assessment_answers (
    assessment_id text not null references dpdpa_assessments (id) on delete cascade,
    check_id text not null,
    status text check (status in ('met', 'partly', 'not_met', 'na')),
    proof text not null default '',
    notes text not null default '',
    owner text not null default '',
    due_on date,
    progress text not null default 'not_started' check (progress in ('not_started', 'in_progress', 'done')),
    updated_by text,
    updated_at timestamptz not null default now(),
    primary key (assessment_id, check_id)
  );
  ${addIndex("dpdpa_assessments_org", "dpdpa_assessments (organisation_id, started_on desc)")}
`);

export type Assessment = {
  id: string;
  organisationId: string;
  organisationName: string;
  assessor: string;
  startedOn: string;
  dueOn: string | null;
  scope: Scope;
  sharedAt: Date | null;
  createdBy: string;
  updatedAt: Date;
};

type Row = {
  id: string;
  organisation_id: string;
  organisation_name: string;
  assessor: string;
  started_on: string;
  due_on: string | null;
  scope: Record<string, unknown>;
  shared_at: Date | null;
  created_by: string;
  updated_at: Date;
};

export const scopeOf = (value: Record<string, unknown>) => Object.fromEntries(SCOPE.map(({ key }) => [key, value[key] === true])) as Scope;

const toAssessment = (row: Row): Assessment => ({
  id: row.id,
  organisationId: row.organisation_id,
  organisationName: row.organisation_name,
  assessor: row.assessor,
  startedOn: row.started_on,
  dueOn: row.due_on,
  scope: scopeOf(row.scope),
  sharedAt: row.shared_at,
  createdBy: row.created_by,
  updatedAt: row.updated_at,
});

const SELECT = `
  select a.id, a.organisation_id, o.name as organisation_name, a.assessor, to_char(a.started_on, 'YYYY-MM-DD') as started_on,
    to_char(a.due_on, 'YYYY-MM-DD') as due_on, a.scope, a.shared_at, a.created_by, a.updated_at
  from dpdpa_assessments a join organisations o on o.id = a.organisation_id`;

export async function listAssessments(filter: { organisationId?: string; sharedOnly?: boolean } = {}) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filter.organisationId) {
    params.push(filter.organisationId);
    where.push(`a.organisation_id = $${params.length}`);
  }
  if (filter.sharedOnly) where.push("a.shared_at is not null");
  const rows = await db.query<Row>(`${SELECT} ${where.length ? `where ${where.join(" and ")}` : ""} order by a.started_on desc, a.created_at desc`, params);
  return rows.map(toAssessment);
}

export async function getAssessment(id: string) {
  const rows = await db.query<Row>(`${SELECT} where a.id = $1`, [id]);
  return rows[0] ? toAssessment(rows[0]) : null;
}

export async function createAssessment(input: { organisationId: string; assessor: string; startedOn: string; dueOn: string | null; scope: Scope; by: string }) {
  const id = randomUUID();
  await db.query(`insert into dpdpa_assessments (id, organisation_id, assessor, started_on, due_on, scope, created_by, updated_by) values ($1, $2, $3, $4, $5, $6, $7, $7)`, [
    id,
    input.organisationId,
    input.assessor,
    input.startedOn,
    input.dueOn,
    JSON.stringify(input.scope),
    input.by,
  ]);
  return id;
}

export async function updateAssessment(
  id: string,
  input: {
    assessor: string;
    startedOn: string;
    dueOn: string | null;
    scope: Scope;
    by: string;
  },
) {
  await db.query(`update dpdpa_assessments set assessor = $2, started_on = $3, due_on = $4, scope = $5, updated_at = now(), updated_by = $6 where id = $1`, [
    id,
    input.assessor,
    input.startedOn,
    input.dueOn,
    JSON.stringify(input.scope),
    input.by,
  ]);
}

export async function setShared(id: string, shared: boolean, by: string) {
  await db.query(`update dpdpa_assessments set shared_at = ${shared ? "coalesce(shared_at, now())" : "null"}, updated_at = now(), updated_by = $2 where id = $1`, [id, by]);
}

export async function deleteAssessment(id: string) {
  await db.query("delete from dpdpa_assessments where id = $1", [id]);
}

type AnswerRow = {
  assessment_id: string;
  check_id: string;
  status: string | null;
  proof: string;
  notes: string;
  owner: string;
  due_on: string | null;
  progress: string;
};

export async function readAnswersFor(ids: string[]) {
  const byAssessment = new Map<string, Map<string, Answer>>(ids.map((id) => [id, new Map()]));
  if (!ids.length) return byAssessment;
  const rows = await db.query<AnswerRow>(
    "select assessment_id, check_id, status, proof, notes, owner, to_char(due_on, 'YYYY-MM-DD') as due_on, progress from dpdpa_assessment_answers where assessment_id = any($1)",
    [ids],
  );
  for (const row of rows)
    byAssessment.get(row.assessment_id)?.set(row.check_id, {
      status: isStatus(row.status) ? row.status : null,
      proof: row.proof,
      notes: row.notes,
      owner: row.owner,
      due: row.due_on,
      progress: isProgress(row.progress) ? row.progress : "not_started",
    });
  return byAssessment;
}

export async function readAnswers(id: string) {
  return (await readAnswersFor([id])).get(id)!;
}

export async function saveFindings(
  id: string,
  findings: {
    checkId: string;
    status: Answer["status"];
    proof: string;
    notes: string;
  }[],
  by: string,
) {
  await db.transaction(async (client) => {
    for (const finding of findings)
      await client.query(
        `insert into dpdpa_assessment_answers (assessment_id, check_id, status, proof, notes, updated_by) values ($1, $2, $3, $4, $5, $6)
         on conflict (assessment_id, check_id) do update set status = excluded.status, proof = excluded.proof, notes = excluded.notes, updated_by = excluded.updated_by, updated_at = now()`,
        [id, finding.checkId, finding.status, finding.proof, finding.notes, by],
      );
    await client.query("update dpdpa_assessments set updated_at = now(), updated_by = $2 where id = $1", [id, by]);
  });
}

export async function savePlan(
  id: string,
  rows: {
    checkId: string;
    owner: string;
    due: string | null;
    progress: Answer["progress"];
  }[],
  by: string,
) {
  await db.transaction(async (client) => {
    for (const row of rows)
      await client.query(
        `update dpdpa_assessment_answers set owner = $3, due_on = $4, progress = $5, updated_by = $6, updated_at = now() where assessment_id = $1 and check_id = $2`,
        [id, row.checkId, row.owner, row.due, row.progress, by],
      );
    await client.query("update dpdpa_assessments set updated_at = now(), updated_by = $2 where id = $1", [id, by]);
  });
}
