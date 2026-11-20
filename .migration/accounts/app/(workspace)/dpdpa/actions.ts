"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { CLIENT_DAILY_LIMIT, dpdpaViewer, mayOpenScan, owns } from "@/lib/dpdpa/access";
import { addressOf } from "@/lib/dpdpa/address";
import { ScannerError, cancelJob, getScan, startScan } from "@/lib/dpdpa/client";
import { addRun, runByJob, runsToday } from "@/lib/dpdpa/runs";
import type { ChildrenData } from "@/lib/dpdpa/types";
import { getOrganisation } from "@/lib/iam";
import { requestHelp } from "@/lib/queries";
import { scanLink } from "@/lib/queries-links";
import { actorOf, requirePermission, Refusal } from "@/lib/session";

const back = (path: string, query: Record<string, string>): never => redirect(`${path}?${new URLSearchParams(query)}`);

const childrenOf = (value: FormDataEntryValue | null): ChildrenData => (value === "yes" || value === "no" ? value : "unsure");

async function permitted(path: string, message: string) {
  try {
    return await requirePermission("dpdpa.scan", message);
  } catch (error) {
    if (error instanceof Refusal) back(path, { error: error.message });
    throw error;
  }
}

/** A scan with a full report: for clients (their own organisation, a daily limit) and the team (any organisation). */
export async function startDpdpaScan(form: FormData) {
  const user = await permitted("/dpdpa", "Only clients and the PineBrook team can run scans.");
  const viewer = dpdpaViewer(user);
  const url = addressOf(form);
  const childrenData = childrenOf(form.get("children"));
  if (!url) back("/dpdpa/new", { error: "Enter the website address to scan, like https://www.example.com." });
  if (form.get("attest") !== "on") back("/dpdpa/new", { error: "Confirm that you are authorised to assess this website.", url: url! });

  let organisationId: string | null = null;
  let organisationName: string | null = null;
  if (viewer.tier === "team") {
    const chosen = String(form.get("organisation") ?? "");
    const organisation = chosen && chosen !== "none" ? await getOrganisation(chosen) : null;
    organisationId = organisation?.id ?? null;
    organisationName = organisation?.name ?? null;
  } else {
    organisationId = viewer.organisationId;
    organisationName = viewer.organisationName;
    if ((await runsToday("scan", { email: viewer.email, organisationId })) >= CLIENT_DAILY_LIMIT) {
      back("/dpdpa/new", { error: `Your organisation has run ${CLIENT_DAILY_LIMIT} scans today, the daily limit. Try again tomorrow.` });
    }
  }

  let jobId: string;
  try {
    const job = await startScan(viewer.caller, url!, true, childrenData);
    jobId = job.job_id;
    await addRun({
      jobId,
      kind: "scan",
      url: url!,
      organisationId,
      organisationName,
      startedBy: viewer.email,
      startedRole: viewer.role,
      childrenData,
      status: job.status,
    });
    await record(actorOf(user), "dpdpa.scan_started", url, { job: jobId, childrenData, organisation: organisationName });
  } catch (error) {
    if (error instanceof ScannerError) back("/dpdpa/new", { error: error.hint ? `${error.message} ${error.hint}` : error.message, url: url! });
    throw error;
  }
  redirect(`/dpdpa/jobs/${encodeURIComponent(jobId!)}`);
}

export async function cancelDpdpaScan(form: FormData) {
  const id = String(form.get("id") ?? "");
  const path = `/dpdpa/jobs/${encodeURIComponent(id)}`;
  const user = await permitted(path, "Only clients and the PineBrook team can cancel scans.");
  const viewer = dpdpaViewer(user);
  if (!owns(viewer, await runByJob(id)) && viewer.tier !== "team") back(path, { error: "That scan is not one of yours." });
  try {
    await cancelJob(viewer.caller, id);
    await record(actorOf(user), "dpdpa.scan_cancelled", id);
  } catch (error) {
    if (error instanceof ScannerError) back(path, { error: error.message });
    throw error;
  }
  redirect(path);
}

/**
 * One click from a full report: the team gets a help request in Queries with the controls that need
 * action attached, and the person follows its status and the reply on the same screen.
 */
export async function askForHelp(form: FormData) {
  const id = String(form.get("id") ?? "");
  const path = `/dpdpa/scans/${encodeURIComponent(id)}`;
  const user = await permitted(path, "Only clients and the PineBrook team can ask about a report.");
  const viewer = dpdpaViewer(user);
  if (!(await mayOpenScan(viewer, id))) back("/dpdpa", { error: "There is no report with that id." });
  let view;
  try {
    view = await getScan(viewer.caller, id);
  } catch (error) {
    if (error instanceof ScannerError) back(path, { error: error.message });
    throw error;
  }
  const gaps = view!.report.results.filter((result) => result.status === "GAP");
  const { query, created } = await requestHelp({
    source: "report",
    link: scanLink(id),
    topic: `Help fixing DPDPA gaps: ${view!.site}`,
    message: `Asked for help from the report. ${gaps.length} ${gaps.length === 1 ? "control needs" : "controls need"} action; score ${view!.report.overall_score ?? "n/a"} / 100.`,
    name: user.name,
    email: user.email,
    organisation: user.organisationName ?? "",
    data: {
      website: view!.report.url,
      score: view!.report.overall_score,
      band: view!.band,
      actionRequired: gaps.map((result) => `${view!.controls[result.control_id]?.title ?? result.control_id} (${result.control_id})`),
      scan: id,
    },
    submittedBy: user.email,
    submittedRole: user.role,
  });
  await record(actorOf(user), "queries.help_requested", query.ref, { scan: id, site: view!.site, created });
  revalidatePath("/queries");
  back(path, { saved: `Sent. ${query.ref} is with the PineBrook team.` });
}
