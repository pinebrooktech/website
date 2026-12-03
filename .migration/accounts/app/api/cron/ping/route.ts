import { timingSafeEqual } from "node:crypto";
import { record } from "@/lib/audit";
import { WEBSITE_RETENTION_DAYS, purgeExpired } from "@/lib/queries";
import { configured } from "@/lib/uptime/db";
import { runScheduledChecks } from "@/lib/uptime/engine";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorised(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

// The Neon "uptime" function calls this with "Authorization: Bearer $CRON_SECRET". Any scheduler that sends the same header works.
// Routine runs do not touch the database, so it can scale to zero between changes (lib/uptime/quiet.ts).
export async function GET(request: Request) {
  if (!authorised(request)) return Response.json({ error: "Unauthorised" }, { status: 401 });
  if (!configured) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  const result = await runScheduledChecks();
  // Once a day, website enquiries past their retention are deleted, even if nobody opens Queries.
  // The hour is fixed so the database wakes for it once, not on every five-minute run.
  if (new Date().getUTCHours() === 21 && new Date().getUTCMinutes() < 5) {
    const deleted = await purgeExpired();
    if (deleted) await record(null, "queries.expired", null, { deleted, olderThanDays: WEBSITE_RETENTION_DAYS });
  }
  return Response.json(result);
}
