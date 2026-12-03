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

/**
 * Query helpers for one feature. Its schema runs on first use, once per server instance. Give a list to run it
 * in steps, in order, each as its own transaction: a step that must take a heavy lock lets go of it before the
 * next step takes others, so instances starting together cannot each hold what the other waits for.
 */
export function database(schema: string | readonly string[]) {
  const steps = typeof schema === "string" ? [schema] : schema;
  const key = steps.join("\n;;\n");
  async function pool() {
    if (!connectionString) throw new Error("DATABASE_URL is not set");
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
