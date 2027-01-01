import "server-only";
import { addIndex, database } from "@/lib/db";

export const AUDIT_RETENTION_DAYS = 400;
export const AUDIT_PAGE = 50;

const db = database(`
  create table if not exists audit_log (
    id bigserial primary key,
    at timestamptz not null default now(),
    actor_email text,
    actor_role text,
    action text not null,
    target text,
    detail jsonb not null default '{}'::jsonb
  );
  ${addIndex("audit_log_at", "audit_log (at desc)")}
  ${addIndex("audit_log_actor", "audit_log (actor_email, id desc)")}
  ${addIndex("audit_log_action", "audit_log (action, id desc)")}
`);

export const AUDIT_GROUPS = {
  auth: "Sign-in",
  iam: "People and roles",
  org: "Organisations",
  workflow: "Workflow",
  data: "Data view",
  dpdpa: "DPDPA scanner",
  readiness: "Readiness",
  assessment: "Assessments",
  queries: "Queries",
  authenticator: "Authenticator",
  settings: "Settings",
  access: "Access checks and exports",
  system: "System",
} as const;

export type AuditActor = { email: string; role: string } | null;

export type AuditEntry = {
  id: number;
  at: Date;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  target: string | null;
  detail: Record<string, unknown>;
};

const clean = (value: string) => value.replace(/\u0000/g, "");

export async function record(actor: AuditActor, action: string, target?: string | null, detail: Record<string, unknown> = {}) {
  try {
    await db.query("insert into audit_log (actor_email, actor_role, action, target, detail) values ($1, $2, $3, $4, $5)", [
      actor ? clean(actor.email) : null,
      actor ? clean(actor.role) : null,
      clean(action),
      target == null ? null : clean(target),
      JSON.stringify(detail, (_key, value) => (typeof value === "string" ? clean(value) : value)),
    ]);
    if (Math.random() < 0.02) {
      await db.query(
        `delete from audit_log where id in (
           select id from audit_log where at < now() - make_interval(days => $1) order by id limit 1000)`,
        [AUDIT_RETENTION_DAYS],
      );
    }
  } catch (error) {
    console.error("Audit entry not written", action, error);
  }
}

type AuditFilter = { group?: string; actor?: string; before?: number };

export async function readAudit(filter: AuditFilter): Promise<{ entries: AuditEntry[]; more: boolean }> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filter.group && filter.group in AUDIT_GROUPS) {
    params.push(`${filter.group}.%`);
    where.push(`action like $${params.length}`);
  }
  if (filter.actor) {
    params.push(`%${filter.actor.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    where.push(`(actor_email like $${params.length} or lower(coalesce(target, '')) like $${params.length})`);
  }
  if (filter.before) {
    params.push(filter.before);
    where.push(`id < $${params.length}`);
  }
  params.push(AUDIT_PAGE + 1);
  const rows = await db.query<{
    id: string;
    at: Date;
    actor_email: string | null;
    actor_role: string | null;
    action: string;
    target: string | null;
    detail: Record<string, unknown>;
  }>(
    `select id, at, actor_email, actor_role, action, target, detail from audit_log
     ${where.length ? `where ${where.join(" and ")}` : ""}
     order by id desc limit $${params.length}`,
    params,
  );
  return {
    more: rows.length > AUDIT_PAGE,
    entries: rows.slice(0, AUDIT_PAGE).map((row) => ({
      id: Number(row.id),
      at: row.at,
      actorEmail: row.actor_email,
      actorRole: row.actor_role,
      action: row.action,
      target: row.target,
      detail: row.detail ?? {},
    })),
  };
}
