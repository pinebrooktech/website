"use server";

import { record } from "@/lib/audit";
import { DataError, describeLink, listTables, readTable, runQuery, type TableRequest } from "@/lib/data/postgres";
import { Refusal, actorOf, requirePermission } from "@/lib/session";

type Answer<T> = ({ ok: true } & T) | { ok: false; error: string };

/** Every action checks the role again, and turns a refusal or a database error into a message for the screen. */
async function answer<T>(work: (actor: ReturnType<typeof actorOf>) => Promise<T>): Promise<Answer<T>> {
  try {
    const user = await requirePermission("data", "Only employees and admins can use Data.");
    return { ok: true, ...(await work(actorOf(user))) };
  } catch (error) {
    if (error instanceof Refusal || error instanceof DataError) return { ok: false, error: error.message };
    console.error("Data request failed", error);
    return { ok: false, error: "That did not work. Try again." };
  }
}

export async function openDatabase(link: string) {
  return answer(async (actor) => {
    const { host, database, user } = describeLink(String(link));
    const tables = await listTables(String(link));
    // The log names the database, never the link: that holds a password.
    await record(actor, "data.connected", `${host}/${database}`, { user, tables: tables.length });
    return { label: `${database} on ${host}`, tables };
  });
}

export async function openTable(link: string, request: TableRequest) {
  return answer(async () => ({
    page: await readTable(String(link), {
      schema: String(request.schema),
      table: String(request.table),
      page: Number(request.page),
      search: String(request.search ?? ""),
      sort: request.sort ? String(request.sort) : null,
      descending: Boolean(request.descending),
    }),
  }));
}

export async function query(link: string, sql: string) {
  return answer(async (actor) => {
    const { host, database } = describeLink(String(link));
    const text = String(sql).slice(0, 20_000);
    const grid = await runQuery(String(link), text);
    await record(actor, "data.query_run", `${host}/${database}`, { sql: text.slice(0, 500), rows: grid.rows.length });
    return { grid };
  });
}
