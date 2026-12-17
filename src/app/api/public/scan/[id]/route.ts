import { NextResponse } from "next/server";
import { ownerOf, visitorCaller, visitorToken } from "@/lib/dpdpa/anonymous";
import { ScannerError, getJob } from "@/lib/dpdpa/client";
import { progressOf } from "@/lib/dpdpa/progress";
import { runByJob } from "@/lib/dpdpa/runs";
import { limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const PER_MINUTE = 40;
const headers = { "cache-control": "no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (limited(request, "public-scan-status", PER_MINUTE)) return NextResponse.json({ message: "Too many requests." }, { status: 429, headers: { ...headers, "retry-after": "60" } });
  const { id } = await params;
  const token = await visitorToken();
  const run = token ? await runByJob(id) : null;
  if (!token || !run || run.startedBy !== ownerOf(token)) return NextResponse.json({ message: "Not found." }, { status: 404, headers });
  try {
    return NextResponse.json(progressOf(await getJob(visitorCaller, id)), { headers });
  } catch (error) {
    if (error instanceof ScannerError) return NextResponse.json({ message: error.message }, { status: error.status === 404 ? 404 : 503, headers });
    throw error;
  }
}
