import { NextResponse, type NextRequest } from "next/server";
import { record } from "@/lib/audit";
import { ownerOf, visitorCookie, visitorToken } from "@/lib/dpdpa/anonymous";
import { claimRuns, runByJob } from "@/lib/dpdpa/runs";
import { appPath } from "@/lib/paths";
import { actorOf, currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await currentUser();
  if (!user || user.blocked) return NextResponse.redirect(new URL(appPath("/signin"), request.nextUrl));
  const token = await visitorToken();
  const wanted = request.nextUrl.searchParams.get("job") ?? "";
  const claimed = token ? await claimRuns(ownerOf(token), user.email, user.role) : [];
  const jobId = claimed.includes(wanted) ? wanted : (claimed[0] ?? null);
  let target = appPath("/dpdpa");
  if (jobId) {
    await record(actorOf(user), "dpdpa.scan_claimed", jobId, { count: claimed.length });
    const run = await runByJob(jobId);
    target = run?.scanId ? appPath(`/dpdpa/scans/${encodeURIComponent(run.scanId)}`) : appPath(`/dpdpa/jobs/${encodeURIComponent(jobId)}`);
  } else if (wanted && (await runByJob(wanted))?.startedBy === user.email) {
    target = appPath(`/dpdpa/jobs/${encodeURIComponent(wanted)}`);
  }
  const response = NextResponse.redirect(new URL(target, request.nextUrl));
  if (token) response.cookies.set({ ...visitorCookie(""), maxAge: 0 });
  return response;
}
