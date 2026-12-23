"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { GUEST_FREE_SCANS, dpdpaViewer, mayOpenScan, owns } from "@/lib/dpdpa/access";
import { addressOf } from "@/lib/dpdpa/address";
import { attestableIds } from "@/lib/dpdpa/attest";
import { attestationOwner, saveAttested } from "@/lib/dpdpa/attestations";
import { ScannerError, cancelJob, getScan, startScan } from "@/lib/dpdpa/client";
import { addRun, listRuns, runByJob, runsByScan, scansUsed } from "@/lib/dpdpa/runs";
import type { ChildrenData } from "@/lib/dpdpa/types";
import { getOrganisation } from "@/lib/iam";
import { requestHelp } from "@/lib/queries";
import { acknowledgeQuery } from "@/lib/services/request";
import { ACCESS_LINK, scanLink } from "@/lib/queries-links";
import { actorOf, requirePermission, Refusal } from "@/lib/session";
import { appPath, safeAppPath } from "@/lib/paths";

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

export async function startDpdpaScan(form: FormData) {
  const user = await permitted(appPath("/dpdpa"), "You cannot run scans.");
  const viewer = dpdpaViewer(user);
  const url = addressOf(form);
  const childrenData = childrenOf(form.get("children"));
  if (!url) back(appPath("/dpdpa/new"), { error: "Enter the website address to scan, like https://www.example.com." });
  if (form.get("attest") !== "on") back(appPath("/dpdpa/new"), { error: "Confirm that you are authorised to assess this website.", url: url! });

  let organisationId: string | null = null;
  let organisationName: string | null = null;
  if (viewer.tier === "team") {
    const chosen = String(form.get("organisation") ?? "");
    const organisation = chosen && chosen !== "none" ? await getOrganisation(chosen) : null;
    organisationId = organisation?.id ?? null;
    organisationName = organisation?.name ?? null;
  } else if (viewer.tier === "guest") {
    if ((await scansUsed(viewer.email)) >= GUEST_FREE_SCANS) {
      back(appPath("/dpdpa/new"), { error: `You have used your ${GUEST_FREE_SCANS} free scans. Ask for full access to keep scanning.`, url: url! });
    }
  } else {
    organisationId = viewer.organisationId;
    organisationName = viewer.organisationName;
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
    if (error instanceof ScannerError) back(appPath("/dpdpa/new"), { error: error.hint ? `${error.message} ${error.hint}` : error.message, url: url! });
    throw error;
  }
  redirect(appPath(`/dpdpa/jobs/${encodeURIComponent(jobId!)}`));
}

export async function cancelDpdpaScan(form: FormData) {
  const id = String(form.get("id") ?? "");
  const path = appPath(`/dpdpa/jobs/${encodeURIComponent(id)}`);
  const user = await permitted(path, "Only customers on the Full plan and the PineBrook team can cancel scans.");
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

export async function askForHelp(form: FormData) {
  const id = String(form.get("id") ?? "");
  const path = appPath(`/dpdpa/scans/${encodeURIComponent(id)}`);
  const user = await permitted(path, "Only customers on the Full plan and the PineBrook team can ask about a report.");
  const viewer = dpdpaViewer(user);
  if (!(await mayOpenScan(viewer, id))) back(appPath("/dpdpa"), { error: "There is no report with that id." });
  let view;
  try {
    view = await getScan(viewer.caller, id);
  } catch (error) {
    if (error instanceof ScannerError) back(path, { error: error.message });
    throw error;
  }
  const gaps = view!.report.results.filter((result) => result.status === "GAP");
  const { query, created, acknowledge } = await requestHelp({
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
  if (acknowledge) acknowledgeQuery(query);
  await record(actorOf(user), "queries.help_requested", query.ref, { scan: id, site: view!.site, created });
  revalidatePath(appPath("/queries"));
  back(path, { saved: `Sent. ${query.ref} is with the PineBrook team.` });
}

export async function saveAttestations(id: string, controls: string[]) {
  const path = appPath(`/dpdpa/scans/${encodeURIComponent(id)}`);
  const user = await permitted(path, "Only customers on the Full plan and the PineBrook team can confirm checks.");
  const viewer = dpdpaViewer(user);
  if (viewer.tier === "guest") throw new Refusal("Confirming checks comes with full access.");
  if (!(await mayOpenScan(viewer, id))) throw new Refusal("There is no report with that id.");
  const view = await getScan(viewer.caller, id);
  const allowed = attestableIds(view);
  const chosen = [...new Set(controls)].filter((control) => allowed.has(control)).sort();
  const run = (await runsByScan([id])).get(id);
  await saveAttested(attestationOwner(run), view.site, chosen, viewer.email);
  await record(actorOf(user), "dpdpa.checks_attested", id, { site: view.site, count: chosen.length });
}

export async function requestFullAccess(form: FormData) {
  const path = safeAppPath(form.get("from"), appPath("/dpdpa"));
  const user = await permitted(path, "You cannot ask for full access.");
  if (user.role !== "guest") back(path, { error: "Your account already has full access." });
  const [used, scans] = await Promise.all([scansUsed(user.email), listRuns({ kind: "scan", email: user.email, limit: GUEST_FREE_SCANS })]);
  const { query, created, acknowledge } = await requestHelp({
    source: "access",
    link: ACCESS_LINK,
    topic: `Full access: ${user.email}`,
    message: `Asked for full access after ${used} of ${GUEST_FREE_SCANS} free scans. Link them to an organisation on the Full plan in People and access to open full reports.`,
    name: user.name,
    email: user.email,
    organisation: "",
    data: { scansUsed: used, freeScans: GUEST_FREE_SCANS, sites: scans.map((run) => run.site), score: scans.map((run) => run.score) },
    submittedBy: user.email,
    submittedRole: user.role,
  });
  if (acknowledge) acknowledgeQuery(query);
  await record(actorOf(user), "queries.help_requested", query.ref, { access: true, created });
  revalidatePath(appPath("/queries"));
  back(path, { saved: `Sent. ${query.ref} is with the PineBrook team, who will open full access for you.` });
}
