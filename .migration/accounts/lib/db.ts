import { Pool, type PoolClient } from "pg";

// Neon's Vercel integration sets DATABASE_URL to the pooled connection string.
const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

export const configured = Boolean(connectionString);

type Cache = { pool?: Pool; ready: Map<string, Promise<unknown>> };
const cache: Cache = ((globalThis as { __pinebrookDb?: Cache }).__pinebrookDb ??= { ready: new Map() });

/** Query helpers for one feature. Its schema runs on first use, once per server instance. */
export function database(schema: string) {
  async function pool() {
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    cache.pool ??= new Pool({ connectionString, max: 4, idleTimeoutMillis: 10_000 });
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
