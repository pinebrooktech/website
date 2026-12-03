import "server-only";
import { cache } from "react";
import { DEFAULT_MODULES, MODULES, MODULE_IDS, isAlwaysOn, isModule, isRole, type ModuleId, type ModuleSetting, type ModuleState } from "@/lib/access";
import { database } from "@/lib/db";

// One row per module a super has changed. A module with no row is on for every role it supports.
const db = database(`
  create table if not exists app_modules (
    id text primary key,
    enabled boolean not null default true,
    roles text[] not null default '{}',
    updated_at timestamptz not null default now(),
    updated_by text
  );
`);

type Row = { id: string; enabled: boolean; roles: string[] };

/** Keeps only roles the module supports, in the module's own order. */
function clean(id: ModuleId, setting: { enabled: boolean; roles: readonly string[] }): ModuleSetting {
  const supported = MODULES[id].roles as readonly string[];
  return { enabled: setting.enabled, roles: supported.filter((role) => setting.roles.includes(role)).filter(isRole) };
}

/** The module settings, read once per request. */
export const readModules = cache(async (): Promise<ModuleState> => {
  const rows = await db.query<Row>("select id, enabled, roles from app_modules");
  const state = structuredClone(DEFAULT_MODULES);
  for (const row of rows) if (isModule(row.id) && !isAlwaysOn(row.id)) state[row.id] = clean(row.id, row);
  return state;
});

/** Saves the modules that changed and returns what changed, for the audit log. */
export async function saveModules(next: ModuleState, by: string) {
  const current = await readModules();
  const changes: { id: ModuleId; from: ModuleSetting; to: ModuleSetting }[] = [];
  for (const id of MODULE_IDS) {
    if (isAlwaysOn(id)) continue;
    const to = clean(id, next[id]);
    const from = current[id];
    if (from.enabled === to.enabled && from.roles.join() === to.roles.join()) continue;
    await db.query(
      `insert into app_modules (id, enabled, roles, updated_at, updated_by) values ($1, $2, $3, now(), $4)
       on conflict (id) do update set enabled = excluded.enabled, roles = excluded.roles, updated_at = now(), updated_by = excluded.updated_by`,
      [id, to.enabled, to.roles, by],
    );
    changes.push({ id, from, to });
  }
  return changes;
}

export type ModuleChange = Awaited<ReturnType<typeof saveModules>>[number];

/** When each changed module was last saved, and by whom. */
export async function moduleHistory() {
  const rows = await db.query<{ id: string; updated_at: Date; updated_by: string | null }>("select id, updated_at, updated_by from app_modules");
  return new Map(rows.filter((row) => isModule(row.id)).map((row) => [row.id as ModuleId, { at: row.updated_at, by: row.updated_by }]));
}
