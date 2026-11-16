import "server-only";
import { Client, type QueryConfig } from "pg";
import { isPublicHost } from "@/lib/uptime/check";

// The Data screen reads someone else's Postgres through a link the person pastes. Nothing about the link
// is stored: each request opens a connection, reads inside a read-only transaction, and closes it.

export const PAGE_ROWS = 50;
const QUERY_ROWS = 1000;
const CELL_CHARS = 2000;
/** Counting stops here, so a huge table still answers quickly. */
const COUNT_LIMIT = 100_000;

export type TableInfo = { schema: string; name: string; kind: "table" | "view"; rows: number | null };
export type Grid = { columns: { name: string; type: string }[]; rows: (string | null)[][] };
export type TablePage = Grid & { total: number; capped: boolean };

export class DataError extends Error {}

const ident = (name: string) => `"${name.replaceAll('"', '""')}"`;

/** Where the link points, without its password. Safe to show and to log. */
export function describeLink(link: string) {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    throw new DataError("That is not a database link. It should look like postgresql://user:password@host/database.");
  }
  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") throw new DataError("Only Postgres links are supported (postgres:// or postgresql://).");
  if (!url.hostname) throw new DataError("The link has no host.");
  return { url, host: url.hostname, database: decodeURIComponent(url.pathname.slice(1)) || "postgres", user: decodeURIComponent(url.username) };
}

function show(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text =
    value instanceof Date
      ? Number.isNaN(value.getTime())
        ? "Invalid date"
        : value.toISOString()
      : Buffer.isBuffer(value)
        ? `\\x${value.subarray(0, CELL_CHARS / 2).toString("hex")}`
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);
  return text.length > CELL_CHARS ? `${text.slice(0, CELL_CHARS)}…` : text;
}

function explain(error: unknown): never {
  if (error instanceof DataError) throw error;
  const code = (error as { code?: string }).code;
  const message = error instanceof Error ? error.message : "The database did not answer.";
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") throw new DataError("That host name does not resolve.");
  if (code === "ECONNREFUSED") throw new DataError("The database refused the connection.");
  if (code === "25006") throw new DataError("Data only reads. That statement would change the database.");
  if (code === "57014") throw new DataError("That took longer than 20 seconds and was stopped.");
  if (/timeout/i.test(message)) throw new DataError("The database did not answer in time.");
  throw new DataError(message.charAt(0).toUpperCase() + message.slice(1));
}

async function reading<T>(link: string, work: (client: Client) => Promise<T>): Promise<T> {
  const { url } = describeLink(link);
  try {
    if (!(await isPublicHost(url.hostname))) throw new DataError("Private and local addresses cannot be opened.");
    // Neon links say sslmode=require. verify-full keeps the same checks and avoids node-postgres's deprecation warning.
    const client = new Client({
      connectionString: url.toString().replace("sslmode=require", "sslmode=verify-full"),
      connectionTimeoutMillis: 10_000,
      query_timeout: 25_000,
      application_name: "PineBrook Accounts Data",
    });
    client.on("error", () => {});
    await client.connect();
    try {
      await client.query("begin transaction read only");
      await client.query("set local statement_timeout = 20000");
      return await work(client);
    } finally {
      await client.query("rollback").catch(() => {});
      await client.end().catch(() => {});
    }
  } catch (error) {
    explain(error);
  }
}

const typeNames = async (client: Client, ids: number[]) => {
  if (!ids.length) return new Map<number, string>();
  const { rows } = await client.query<{ oid: number; name: string }>("select oid::int as oid, format_type(oid, null) as name from pg_type where oid = any($1::oid[])", [ids]);
  return new Map(rows.map((row) => [row.oid, row.name]));
};

async function gridOf(client: Client, result: { fields: { name: string; dataTypeID: number }[]; rows: unknown[][] }): Promise<Grid> {
  const names = await typeNames(client, [...new Set(result.fields.map((field) => field.dataTypeID))]);
  return {
    columns: result.fields.map((field) => ({ name: field.name, type: names.get(field.dataTypeID) ?? "" })),
    rows: result.rows.map((row) => row.map(show)),
  };
}

/** Every table and view the link's user can read, outside Postgres's own schemas. */
export function listTables(link: string) {
  return reading(link, async (client) => {
    const { rows } = await client.query<TableInfo>(
      `select n.nspname as schema, c.relname as name,
              case when c.relkind in ('v', 'm') then 'view' else 'table' end as kind,
              case when c.relkind in ('v') or c.reltuples < 0 then null else c.reltuples::bigint::float8 end as rows
         from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where c.relkind in ('r', 'p', 'v', 'm', 'f')
          and n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\\_%'
          and has_schema_privilege(n.oid, 'usage') and has_table_privilege(c.oid, 'select')
        order by (n.nspname = 'public') desc, n.nspname, c.relname
        limit 2000`,
    );
    return rows;
  });
}

export type TableRequest = { schema: string; table: string; page: number; search: string; sort: string | null; descending: boolean };

/** One page of a table. Search matches the text of the whole row, in any column. */
export function readTable(link: string, request: TableRequest) {
  return reading(link, async (client): Promise<TablePage> => {
    const from = `${ident(request.schema)}.${ident(request.table)} as r`;
    const search = request.search.trim().slice(0, 200);
    const where = search ? "where r::text ilike $1" : "";
    const params = search ? [`%${search.replace(/[\\%_]/g, "\\$&")}%`] : [];
    const page = Math.max(0, Math.floor(request.page) || 0);

    let order = "";
    if (request.sort) {
      // Only a real column of this table may be sorted on, whatever the browser sent.
      const { rows } = await client.query(
        "select 1 from pg_attribute where attrelid = to_regclass($1) and attname = $2 and attnum > 0 and not attisdropped",
        [`${ident(request.schema)}.${ident(request.table)}`, request.sort],
      );
      if (rows.length) order = `order by r.${ident(request.sort)} ${request.descending ? "desc nulls last" : "asc nulls last"}`;
    }

    const result = await client.query({
      text: `select r.* from ${from} ${where} ${order} limit ${PAGE_ROWS} offset ${page * PAGE_ROWS}`,
      values: params,
      rowMode: "array",
    });
    const count = await client.query<{ n: number }>(`select count(*)::int as n from (select 1 from ${from} ${where} limit ${COUNT_LIMIT + 1}) c`, params);
    const total = count.rows[0].n;
    return { ...(await gridOf(client, result)), total: Math.min(total, COUNT_LIMIT), capped: total > COUNT_LIMIT };
  });
}

/** Runs one reading statement and returns its first rows. */
export function runQuery(link: string, sql: string) {
  return reading(link, async (client): Promise<Grid & { more: boolean }> => {
    const text = sql.trim().replace(/;\s*$/, "");
    if (!text) throw new DataError("Write a query first.");
    // The extended protocol takes one statement at a time, so nothing can follow the cursor and leave the read-only transaction.
    await client.query({ text: `declare pinebrook_data no scroll cursor for ${text}`, queryMode: "extended" } as QueryConfig);
    const result = await client.query({ text: `fetch ${QUERY_ROWS + 1} from pinebrook_data`, rowMode: "array" });
    const more = result.rows.length > QUERY_ROWS;
    return { ...(await gridOf(client, { fields: result.fields, rows: result.rows.slice(0, QUERY_ROWS) })), more };
  });
}
