import { NextResponse } from "next/server";
import { record } from "@/lib/audit";
import { MAX_STARTS_PER_HOUR, STARTS_PER_VISITOR, newVisitorToken, ownerOf, visitorCaller, visitorCookie, visitorToken } from "@/lib/dpdpa/anonymous";
import { addressOf } from "@/lib/dpdpa/address";
import { ScannerError, dpdpaConfigured, scansEnabled, startScan } from "@/lib/dpdpa/client";
import { addRun, anonymousRuns, anonymousStartsSince } from "@/lib/dpdpa/runs";
import type { ChildrenData } from "@/lib/dpdpa/types";
import { fromOwnSite } from "@/lib/origin";
import { limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const HOUR_MS = 60 * 60_000;

const fail = (status: number, message: string) => NextResponse.json({ message }, { status, headers: { "cache-control": "no-store" } });
const childrenOf = (value: FormDataEntryValue | null): ChildrenData => (value === "yes" || value === "no" ? value : "unsure");

export async function POST(request: Request) {
  if (!fromOwnSite(request)) return fail(403, "Forbidden");
  if (limited(request, "public-scan", STARTS_PER_VISITOR, HOUR_MS)) return fail(429, "Too many scans from here. Sign in to keep scanning, or try again later.");
  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "Enter the website address to scan, like https://www.example.com.");
  const url = addressOf(form);
  if (!url) return fail(400, "Enter the website address to scan, like https://www.example.com.");
  if (form.get("attest") !== "on") return fail(400, "Confirm that you are authorised to assess this website.");
  if (!dpdpaConfigured || !(await scansEnabled())) return fail(503, "The scanner is not taking new scans right now. Try again later.");
  if ((await anonymousStartsSince(new Date(Date.now() - HOUR_MS))) >= MAX_STARTS_PER_HOUR) return fail(429, "The scanner is busy. Try again in a few minutes.");

  const token = (await visitorToken()) ?? newVisitorToken();
  const owner = ownerOf(token);
  if ((await anonymousRuns(owner)).length >= STARTS_PER_VISITOR) return fail(429, "Sign in to see your scans and run more.");

  const childrenData = childrenOf(form.get("children"));
  try {
    const job = await startScan(visitorCaller, url, true, childrenData);
    await addRun({ jobId: job.job_id, kind: "scan", url, organisationId: null, organisationName: null, startedBy: owner, startedRole: "guest", childrenData, status: job.status });
    await record(null, "dpdpa.scan_started", url, { job: job.job_id, childrenData, anonymous: true });
    const response = NextResponse.json({ jobId: job.job_id }, { headers: { "cache-control": "no-store" } });
    response.cookies.set(visitorCookie(token));
    return response;
  } catch (error) {
    if (error instanceof ScannerError) return fail(error.status >= 500 ? 503 : 400, error.hint ? `${error.message} ${error.hint}` : error.message);
    throw error;
  }
}
