import { can } from "@/lib/access";
import { currentUser } from "@/lib/session";
import { DONE_WINDOW_DAYS } from "@/lib/workflow/types";
import { doneCutoff } from "@/lib/workflow/rows";
import { realtimeUrl, sealCards } from "@/lib/workflow/live";

export const dynamic = "force-dynamic";

const DAY = 86_400_000;

/** Renews the board's sealed live query. Sealed queries last about a minute. */
export async function POST(request: Request) {
  if (!realtimeUrl) return Response.json({ error: "Realtime is not configured" }, { status: 503 });

  const user = await currentUser();
  const email = user && !user.blocked && can(user.role, "workflow") ? user.email : null;
  const body = (await request.json().catch(() => null)) as { email?: unknown; cutoff?: unknown } | null;
  // A different person signed in on another tab: the page must reload rather than renew someone else's query.
  if (!email || body?.email !== email) return Response.json({ error: "Signed out" }, { status: 401 });

  // A renewal has to seal the same query the page started with, so it reuses the page's cutoff, within reason.
  const cutoff = new Date(typeof body?.cutoff === "string" ? body.cutoff : NaN);
  const today = doneCutoff(DONE_WINDOW_DAYS).getTime();
  if (Number.isNaN(cutoff.getTime()) || cutoff.getTime() % DAY !== 0 || cutoff.getTime() > today || cutoff.getTime() < today - 7 * DAY) {
    return Response.json({ error: "Reload the board" }, { status: 400 });
  }

  return Response.json(await sealCards(cutoff), { headers: { "Cache-Control": "no-store" } });
}
