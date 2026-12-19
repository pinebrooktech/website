import { limited } from "@/lib/ratelimit";
import { completedScans } from "@/lib/dpdpa/runs";
import { scansShown } from "@/lib/scan-floor";

export const dynamic = "force-dynamic";

const PER_MINUTE = 60;
const OPEN = { "Access-Control-Allow-Origin": "*" };
const SIX_HOURS = 6 * 60 * 60;

export async function GET(request: Request) {
  if (limited(request, "scan-count", PER_MINUTE)) return Response.json({ message: "Too many requests." }, { status: 429, headers: { ...OPEN, "Retry-After": "60" } });
  try {
    const scans = scansShown(await completedScans());
    return Response.json({ scans }, { headers: { ...OPEN, "Cache-Control": `public, max-age=3600, s-maxage=${SIX_HOURS}, stale-while-revalidate=3600` } });
  } catch (error) {
    console.error("scan-count failed", error);
    return Response.json({ message: "Unavailable." }, { status: 503, headers: { ...OPEN, "Cache-Control": "no-store" } });
  }
}
