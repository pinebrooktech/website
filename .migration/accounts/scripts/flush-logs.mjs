// Empties the database's logs: the audit log and the raw uptime check results. Nothing else.
//
//   node --env-file=.env.local scripts/flush-logs.mjs                               look only: counts rows, changes nothing
//   node --env-file=.env.local scripts/flush-logs.mjs --confirm=<database>@<host>   flush, naming the database it will empty
//
// It reads DATABASE_URL (or POSTGRES_URL) like the app does, so it runs against whichever database that points at.
// --confirm must name the database and its host, exactly as the look prints them: Neon calls the database "neondb" on every
// branch, so the name alone would not tell production from a copy. The flush is one transaction, and it leaves a single
// audit entry saying that the logs were flushed and how many rows went, so an empty audit log is never silent. Nothing
// undoes it but a restore from a backup.
import pg from "pg";

// The tables that are logs: history that only records what happened. The rest is data the app runs on.
// A flush's own audit entry is not counted, so running it twice does not overwrite the record of the first.
const LOGS = [
  { table: "audit_log", what: "Every sign-in, access change and edit", count: "count(*) filter (where action <> 'system.logs_flushed')" },
  { table: "uptime_checks", what: "Raw monitor check results", count: "count(*)" },
];
const KEPT =
  "people and roles, organisations, workflow cards, queries, DPDPA runs, monitors, incidents and their timelines, daily uptime totals, module settings and sign-in codes";

const usage = () =>
  console.log("Usage: node --env-file=.env.local scripts/flush-logs.mjs [--confirm=<database>@<host>]\nWithout --confirm it only counts what would be flushed.");

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(0);
}
const confirmArg = args.find((arg) => arg.startsWith("--confirm="));
const stray = args.find((arg) => arg !== confirmArg);
if (stray) {
  console.error(`Unknown option: ${stray}`);
  usage();
  process.exit(1);
}
const confirm = confirmArg?.slice("--confirm=".length) ?? null;

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Run it with --env-file=.env.local, or export DATABASE_URL.");
  process.exit(1);
}
const { hostname, pathname } = new URL(url);
const database = decodeURIComponent(pathname.slice(1));
const target = `${database}@${hostname}`;
const rows = (n) => `${Number(n).toLocaleString("en-GB")} ${Number(n) === 1 ? "row" : "rows"}`;

// Neon URLs say sslmode=require; verify-full is the same check without node-postgres's deprecation warning (as in lib/db.ts).
const client = new pg.Client({ connectionString: url.replace("sslmode=require", "sslmode=verify-full") });

/** Returns the exit code. */
async function run() {
  const present = [];
  for (const log of LOGS) {
    const { rows: found } = await client.query("select to_regclass($1) is not null as present", [log.table]);
    if (!found[0].present) continue;
    const { rows: counted } = await client.query(`select ${log.count}::text as n from ${log.table}`);
    present.push({ ...log, n: Number(counted[0].n) });
  }

  console.log(`Database  ${database} on ${hostname}\n`);
  if (!present.length) {
    console.log("Nothing to flush: the database has none of the log tables yet.");
    return 0;
  }
  const width = Math.max(...present.map((log) => log.table.length));
  for (const log of present) console.log(`  ${log.table.padEnd(width)}  ${rows(log.n).padStart(12)}  ${log.what}`);
  console.log(`\nLeft alone: ${KEPT}.\n`);

  const total = present.reduce((sum, log) => sum + log.n, 0);
  if (total === 0) {
    console.log("The logs are already empty.");
    return 0;
  }
  if (confirm === null) {
    console.log(`Dry run: nothing was changed. To flush this database, run it again with --confirm=${target}`);
    return 0;
  }
  if (confirm !== target) {
    console.error(`--confirm names "${confirm}" but this is "${target}". Nothing was changed.`);
    return 1;
  }

  await client.query("begin");
  try {
    // Do not queue behind the app for long: a busy table is a reason to try again, not to hold everyone up.
    await client.query("set local lock_timeout = '10s'");
    await client.query(`truncate table ${present.map((log) => log.table).join(", ")} restart identity`);
    if (present.some((log) => log.table === "audit_log")) {
      const removed = Object.fromEntries(present.map((log) => [log.table, log.n]));
      await client.query("insert into audit_log (actor_email, action, detail) values ('system', 'system.logs_flushed', $1)", [
        JSON.stringify({ removed, by: "scripts/flush-logs.mjs" }),
      ]);
    }
    await client.query("commit");
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  }
  console.log(`Flushed ${rows(total)}. One audit entry, "system.logs_flushed", records it.`);
  return 0;
}

try {
  await client.connect();
  process.exitCode = await run();
} catch (error) {
  console.error(`Not flushed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
