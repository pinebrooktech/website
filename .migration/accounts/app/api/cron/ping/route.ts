import { timingSafeEqual } from "node:crypto";
import { configured } from "@/lib/uptime/db";
import { runAllChecks } from "@/lib/uptime/engine";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorised(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

// Vercel Cron calls this with "Authorization: Bearer $CRON_SECRET". Any scheduler that sends the same header works.
export async function GET(request: Request) {
  if (!authorised(request)) return Response.json({ error: "Unauthorised" }, { status: 401 });
  if (!configured) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  return Response.json(await runAllChecks());
}
