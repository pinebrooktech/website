import "server-only";
import { database } from "@/lib/db";

/** Entries older than this are deleted, a few at a time, as new ones arrive. */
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
  create index if not exists audit_log_at on audit_log (at desc);
  create index if not exists audit_log_actor on audit_log (actor_email, id desc);
  create index if not exists audit_log_action on audit_log (action, id desc);
`);

/** Action names, grouped by the part of the app they come from. The prefix before the dot is the group. */
export const AUDIT_GROUPS = {
  auth: "Sign-in",
  iam: "People and roles",
  org: "Organisations",
  workflow: "Workflow",
  // The Data view was removed; the group stays so its past entries can still be filtered.
  data: "Data view",
  dpdpa: "DPDPA scanner",
  readiness: "Readiness",
  queries: "Queries",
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

// Postgres text and jsonb cannot hold a NUL, and a doctored request can carry one. Dropping it keeps the entry
// writable: otherwise the write fails, is swallowed below, and the very attempt being logged leaves no trace.
const clean = (value: string) => value.replace(/\u0000/g, "");

/**
 * Writes one entry. A failed write is logged, never thrown: the change it describes has already
 * happened, and refusing it now would leave the person unsure whether it saved.
 */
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

export type AuditFilter = { group?: string; actor?: string; before?: number };

/** Newest first, AUDIT_PAGE at a time. `before` is the id of the last entry on the previous page. */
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
