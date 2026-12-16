import "server-only";
import { database } from "@/lib/db";
import type { Run } from "./runs";

const db = database(`
  create table if not exists dpdpa_attestations (
    owner text not null,
    site text not null,
    controls jsonb not null default '[]'::jsonb,
    updated_by text not null,
    updated_at timestamptz not null default now(),
    primary key (owner, site)
  );
`);

export const attestationOwner = (run: Run | null | undefined) => run?.organisationId ?? run?.startedBy ?? "team";

export async function attestedControls(owner: string, site: string): Promise<Set<string>> {
  const rows = await db.query<{ controls: string[] }>("select controls from dpdpa_attestations where owner = $1 and site = $2", [owner, site]);
  return new Set(rows[0]?.controls ?? []);
}

export async function saveAttested(owner: string, site: string, controls: string[], email: string) {
  await db.query(
    `insert into dpdpa_attestations (owner, site, controls, updated_by) values ($1, $2, $3::jsonb, $4)
     on conflict (owner, site) do update set controls = excluded.controls, updated_by = excluded.updated_by, updated_at = now()`,
    [owner, site, JSON.stringify(controls), email],
  );
}
