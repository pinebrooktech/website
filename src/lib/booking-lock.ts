import "server-only";
import { database } from "@/lib/db";

const db = database([]);

export async function withBookingLock<T>(work: () => Promise<T>): Promise<T | null> {
  let result: T | null = null;
  await db.transaction(async (client) => {
    const { rows } = await client.query<{ held: boolean }>("select pg_try_advisory_xact_lock(hashtext('expert-call')) as held");
    if (rows[0].held) result = await work();
  });
  return result;
}
