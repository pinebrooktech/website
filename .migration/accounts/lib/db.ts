import { attachDatabasePool } from "@vercel/functions";
import { Pool, type PoolClient } from "pg";

// Neon's Vercel integration sets DATABASE_URL to the pooled connection string.
const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

export const configured = Boolean(connectionString);

/** The database name in DATABASE_URL, which Neon Realtime needs to seal queries. */
export const databaseName = connectionString ? decodeURIComponent(new URL(connectionString).pathname.slice(1)) : "";

function createPool() {
  // Neon URLs say sslmode=require. verify-full keeps the same checks and avoids node-postgres's deprecation warning.
  const pool = new Pool({
    connectionString: connectionString!.replace("sslmode=require", "sslmode=verify-full"),
    max: 4,
    idleTimeoutMillis: 10_000,
  });
  // On Vercel Fluid compute, closes idle clients before an instance is suspended.
  attachDatabasePool(pool);
  // An idle client dropped by Neon scaling to zero must not crash the process.
  pool.on("error", (error) => console.error("Postgres pool error", error));
  return pool;
}

type Cache = { pool?: Pool; ready: Map<string, Promise<unknown>> };
const cache: Cache = ((globalThis as { __pinebrookDb?: Cache }).__pinebrookDb ??= { ready: new Map() });

/** Query helpers for one feature. Its schema runs on first use, once per server instance. */
export function database(schema: string) {
  async function pool() {
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    cache.pool ??= createPool();
    let ready = cache.ready.get(schema);
    if (!ready) {
      ready = cache.pool.query(schema).catch((error) => {
        cache.ready.delete(schema);
        throw error;
      });
      cache.ready.set(schema, ready);
    }
    await ready;
    return cache.pool;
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
