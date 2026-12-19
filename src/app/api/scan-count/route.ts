import { limited } from "@/lib/ratelimit";
import { completedScans } from "@/lib/dpdpa/runs";

export const dynamic = "force-dynamic";

const PER_MINUTE = 60;

export async function GET(request: Request) {
  if (limited(request, "scan-count", PER_MINUTE)) return Response.json({ message: "Too many requests." }, { status: 429, headers: { "Retry-After": "60" } });
  try {
    const scans = Math.ceil((await completedScans()) / 10) * 10;
    return Response.json({ scans }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("scan-count failed", error);
    return Response.json({ message: "Unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
