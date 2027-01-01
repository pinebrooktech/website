import "server-only";
import { randomUUID } from "node:crypto";
import { database } from "@/lib/db";
import { remainingMs, totpAt } from "./totp";
import { openWith, parseVaultKey, sealWith } from "./vault";

const db = database(`
  create table if not exists authenticator_accounts (
    id text primary key,
    name text not null,
    secret_sealed text not null,
    created_at timestamptz not null default now(),
    created_by text
  )
`);

export const NAME_MAX = 60;

export const vaultKey = () => parseVaultKey(process.env.AUTHENTICATOR_KEY);

export type CodeRow = { id: string; name: string; code: string | null };

export async function currentCodes(at = Date.now()): Promise<{ accounts: CodeRow[]; remainingMs: number }> {
  const key = vaultKey();
  const rows = await db.query<{ id: string; name: string; secret_sealed: string }>(
    "select id, name, secret_sealed from authenticator_accounts order by lower(name), id",
  );
  const accounts = rows.map((row): CodeRow => {
    if (!key) return { id: row.id, name: row.name, code: null };
    try {
      const secret = Buffer.from(openWith(key, row.secret_sealed), "base64");
      return { id: row.id, name: row.name, code: totpAt(secret, at) };
    } catch {
      return { id: row.id, name: row.name, code: null };
    }
  });
  return { accounts, remainingMs: remainingMs(at) };
}

export async function addAccount(name: string, secret: Buffer, by: string) {
  const key = vaultKey();
  if (!key) throw new Error("AUTHENTICATOR_KEY is not set");
  const id = randomUUID();
  await db.query("insert into authenticator_accounts (id, name, secret_sealed, created_by) values ($1, $2, $3, $4)", [
    id,
    name,
    sealWith(key, secret.toString("base64")),
    by,
  ]);
  return id;
}

export async function removeAccount(id: string) {
  const rows = await db.query<{ name: string }>("delete from authenticator_accounts where id = $1 returning name", [id]);
  return rows[0]?.name ?? null;
}
