import { timingSafeEqual } from "node:crypto";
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
  return Response.json(await runScheduledChecks());
}
