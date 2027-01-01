import "server-only";
import { randomUUID } from "node:crypto";
import type { Role } from "@/lib/access";
import { database } from "@/lib/db";
import { getUser } from "@/lib/iam";
import { canSee, type Owner } from "./scope";
import { remainingMs, totpAt } from "./totp";
import { openWith, parseVaultKey, sealWith } from "./vault";

const db = database(`
  create table if not exists authenticator_accounts (
    id text primary key,
    name text not null,
    secret_sealed text not null,
    owner_email text not null,
    shared boolean not null default false,
    created_at timestamptz not null default now()
  );
  create index if not exists authenticator_accounts_owner on authenticator_accounts (owner_email);
`);

export const NAME_MAX = 60;

export const vaultKey = () => parseVaultKey(process.env.AUTHENTICATOR_KEY);

export type CodeRow = { id: string; name: string; ownerEmail: string; shared: boolean; mine: boolean; code: string | null };

export async function visibleCodes(viewer: Owner, at = Date.now()): Promise<{ accounts: CodeRow[]; remainingMs: number }> {
  const key = vaultKey();
  const rows = await db.query<{ id: string; name: string; owner_email: string; shared: boolean; secret_sealed: string }>(
    "select id, name, owner_email, shared, secret_sealed from authenticator_accounts order by lower(name), id",
  );
  const owners = new Map<string, Role | null>();
  for (const email of new Set(rows.map((row) => row.owner_email))) owners.set(email, (await getUser(email))?.role ?? null);
  const accounts: CodeRow[] = [];
  for (const row of rows) {
    const ownerRole = owners.get(row.owner_email) ?? null;
    const visible = canSee(viewer, { ownerEmail: row.owner_email, shared: row.shared, ownerRole });
    if (!visible) continue;
    let code: string | null = null;
    if (key) {
      try {
        code = totpAt(Buffer.from(openWith(key, row.secret_sealed), "base64"), at);
      } catch {
        code = null;
      }
    }
    accounts.push({ id: row.id, name: row.name, ownerEmail: row.owner_email, shared: row.shared, mine: row.owner_email === viewer.email, code });
  }
  return { accounts, remainingMs: remainingMs(at) };
}

export async function addAccount(name: string, secret: Buffer, ownerEmail: string) {
  const key = vaultKey();
  if (!key) throw new Error("AUTHENTICATOR_KEY is not set");
  await db.query("insert into authenticator_accounts (id, name, secret_sealed, owner_email) values ($1, $2, $3, $4)", [
    randomUUID(),
    name,
    sealWith(key, secret.toString("base64")),
    ownerEmail,
  ]);
}

export async function setShared(id: string, ownerEmail: string, shared: boolean) {
  const rows = await db.query<{ name: string }>(
    "update authenticator_accounts set shared = $3 where id = $1 and owner_email = $2 returning name",
    [id, ownerEmail, shared],
  );
  return rows[0]?.name ?? null;
}

export async function removeAccount(id: string, ownerEmail: string) {
  const rows = await db.query<{ name: string }>("delete from authenticator_accounts where id = $1 and owner_email = $2 returning name", [id, ownerEmail]);
  return rows[0]?.name ?? null;
}
