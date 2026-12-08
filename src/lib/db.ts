import { attachDatabasePool } from "@vercel/functions";
import { Pool, type PoolClient } from "pg";

const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

function databaseOf(value: string | undefined) {
  try {
    return value ? decodeURIComponent(new URL(value).pathname.slice(1)) : null;
  } catch {
    return null;
  }
}

const parsedName = databaseOf(connectionString);

export const configured = parsedName !== null;

export const databaseName = parsedName ?? "";

function createPool() {
  const pool = new Pool({
    connectionString: connectionString!.replace("sslmode=require", "sslmode=verify-full"),
    max: 4,
    idleTimeoutMillis: 10_000,
  });
  attachDatabasePool(pool);
  pool.on("error", (error) => console.error("Postgres pool error", error));
  return pool;
}

type Cache = { pool?: Pool; ready: Map<string, Promise<unknown>> };
const cache: Cache = ((globalThis as { __pinebrookDb?: Cache }).__pinebrookDb ??= { ready: new Map() });

export function database(schema: string | readonly string[]) {
  const steps = typeof schema === "string" ? [schema] : schema;
  const key = steps.join("\n;;\n");
  async function pool() {
    if (!configured) throw new Error("DATABASE_URL is not set or is not a valid URL");
    cache.pool ??= createPool();
    const pg = cache.pool;
    let ready = cache.ready.get(key);
    if (!ready) {
      ready = (async () => {
        for (const step of steps) await pg.query(step);
      })().catch((error) => {
        cache.ready.delete(key);
        throw error;
      });
      cache.ready.set(key, ready);
    }
    await ready;
    return pg;
  }

  async function query<Row>(text: string, params: unknown[] = []): Promise<Row[]> {
    const result = await (await pool()).query(text, params);
    return result.rows as Row[];
  }

  async function transaction(work: (client: PoolClient) => Promise<void>) {
    const client = await (await pool()).connect();
    try {
      await client.query("begin");
      await work(client);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  }

  return { query, transaction };
}

export function addColumn(table: string, column: string, definition: string) {
  return `
  do $$
  begin
    if not exists (
      select 1 from information_schema.columns
      where table_schema = current_schema() and table_name = '${table}' and column_name = '${column}'
    ) then
      alter table ${table} add column if not exists ${column} ${definition};
    end if;
  end $$;`;
}

export function addIndex(name: string, on: string) {
  return `
  do $$
  begin
    if to_regclass('${name}') is null then
      create index if not exists ${name} on ${on};
    end if;
  end $$;`;
}
