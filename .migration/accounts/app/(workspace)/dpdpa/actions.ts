"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BAND } from "@/components/dpdpa";
import { record } from "@/lib/audit";
import { CLIENT_DAILY_LIMIT, GUEST_DAILY_LIMIT, dpdpaViewer, mayOpenScan, owns } from "@/lib/dpdpa/access";
import { ScannerError, cancelJob, dpdpaConfigured, getScan, scansEnabled, startScan } from "@/lib/dpdpa/client";
import { ANSWERS, SECTORS, SIZES, areasFor, bandsOf, isAnswer, previewSummary, questionKey } from "@/lib/dpdpa/readiness";
import { addRun, runByJob, runsToday, saveAreas } from "@/lib/dpdpa/runs";
import type { ChildrenData } from "@/lib/dpdpa/types";
import { getOrganisation } from "@/lib/iam";
import { addQuery, requestHelp } from "@/lib/queries";
import { checkLink, scanLink } from "@/lib/queries-links";
import { READINESS_AREAS } from "@/lib/services/catalogue";
import { actorOf, requirePermission, Refusal } from "@/lib/session";

const back = (path: string, query: Record<string, string>): never => redirect(`${path}?${new URLSearchParams(query)}`);

const childrenOf = (value: FormDataEntryValue | null): ChildrenData => (value === "yes" || value === "no" ? value : "unsure");

function addressOf(form: FormData) {
  let url = String(form.get("url") ?? "").trim().slice(0, 2048);
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const parsed = new URL(url);
    return parsed.hostname.includes(".") ? parsed.toString() : null;
  } catch {
    return null;
  }
}

async function permitted(permission: "dpdpa" | "dpdpa.scan", path: string, message: string) {
  try {
    return await requirePermission(permission, message);
  } catch (error) {
    if (error instanceof Refusal) back(path, { error: error.message });
    throw error;
  }
}

/** A scan with a full report: for clients (their own organisation, a daily limit) and the team (any organisation). */
export async function startDpdpaScan(form: FormData) {
  const user = await permitted("dpdpa.scan", "/dpdpa", "Only clients and the PineBrook team can run scans.");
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

/**
 * A guest's readiness check: their answers plus a scan of the site, shown back as a preview by area.
 * The scan's report stays with the scanner and the team; the guest never sees a control or a finding.
 */
export async function startReadinessCheck(form: FormData) {
  const user = await permitted("dpdpa", "/dpdpa", "The DPDPA readiness check is not available to you.");
  const viewer = dpdpaViewer(user);
  const path = "/dpdpa";
  const url = addressOf(form);
  const organisation = String(form.get("organisation") ?? "").trim().slice(0, 120);
  const sectorAnswer = String(form.get("sector") ?? "");
  const sector = (SECTORS as readonly string[]).includes(sectorAnswer) ? sectorAnswer : "";
  const sizeAnswer = String(form.get("size") ?? "");
  const size = SIZES.find((entry) => entry.value === sizeAnswer)?.value ?? "";
  const kidsAnswer = String(form.get("kids") ?? "");
  const kids = kidsAnswer === "yes" || kidsAnswer === "no" ? kidsAnswer : "";
  if (!url) back(path, { new: "1", error: "Enter your website address, like https://www.example.com." });
  if (!sector || !size || !kids) back(path, { new: "1", error: "Tell us your sector, how many people's data you hold and whether you serve children." });
  // Every question in every area that applies; the Children's data area only where children may use the service.
  const answers: Record<string, string> = { kids };
  let missing = 0;
  for (const area of areasFor({ kids })) {
    area.questions.forEach((_, index) => {
      const key = questionKey(area, index);
      const value = form.get(key);
      if (isAnswer(value)) answers[key] = value;
      else missing += 1;
    });
  }
  if (missing) back(path, { new: "1", error: `Answer every question. ${missing} ${missing === 1 ? "is" : "are"} still open.` });
  if (form.get("attest") !== "on") back(path, { new: "1", error: "Confirm that you are authorised to assess this website." });
  if ((await runsToday("preview", { email: viewer.email })) >= GUEST_DAILY_LIMIT) {
    back(path, { error: `You have run ${GUEST_DAILY_LIMIT} readiness checks today, the daily limit. Try again tomorrow.` });
  }

  const childrenData = childrenOf(kids);
  const about = { sector, size, kids, ...(organisation ? { organisation } : {}) };
  const details = { ...answers, ...about };
  let jobId: string;
  try {
    if (dpdpaConfigured && (await scansEnabled())) {
      const job = await startScan(viewer.caller, url!, true, childrenData);
      jobId = job.job_id;
      await addRun({ jobId, kind: "preview", url: url!, organisationId: null, organisationName: organisation || null, startedBy: viewer.email, startedRole: viewer.role, childrenData, answers: details, status: job.status });
    } else {
      // No scanner to ask: the preview rests on the answers, and says so.
      jobId = `answers-${randomUUID()}`;
      await addRun({ jobId, kind: "preview", url: url!, organisationId: null, organisationName: organisation || null, startedBy: viewer.email, startedRole: viewer.role, childrenData, answers: details, status: "complete" });
      await saveAreas(jobId, {});
    }
    await record(actorOf(user), "dpdpa.check_started", url, { job: jobId, ...about });
    // The whole form, with each question's own words, goes to Queries for the team.
    const answerLabel = (value: string) => ANSWERS.find((answer) => answer.value === value)?.label ?? value;
    const query = await addQuery({
      source: "readiness",
      topic: `DPDPA readiness: ${new URL(url!).hostname}`,
      name: user.name,
      email: user.email,
      organisation,
      data: {
        website: url,
        organisation: organisation || null,
        sector,
        peopleData: SIZES.find((entry) => entry.value === size)?.label ?? size,
        servesChildren: kids === "yes" ? "Yes" : "No",
        answers: Object.fromEntries(
          areasFor({ kids }).flatMap((area) => area.questions.map((question, index) => [`${area.name}: ${question}`, answerLabel(answers[questionKey(area, index)])])),
        ),
        check: jobId,
      },
      submittedBy: user.email,
      submittedRole: user.role,
      link: checkLink(jobId),
    });
    await record(actorOf(user), "queries.sent", query.ref, { topic: query.topic });
  } catch (error) {
    if (error instanceof ScannerError) back(path, { new: "1", error: error.hint ? `${error.message} ${error.hint}` : error.message });
    throw error;
  }
  redirect(`${path}?${new URLSearchParams({ check: jobId! })}`);
}

export async function cancelDpdpaScan(form: FormData) {
  const id = String(form.get("id") ?? "");
  const path = `/dpdpa/jobs/${encodeURIComponent(id)}`;
  const user = await permitted("dpdpa.scan", path, "Only clients and the PineBrook team can cancel scans.");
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
 * One click from a readiness check or a full report: the team gets a help request in Queries with
 * the results attached, and the person follows its status and the reply on the same screen.
 */
export async function askForHelp(form: FormData) {
  const kind = form.get("kind") === "scan" ? "scan" : "check";
  const id = String(form.get("id") ?? "");
  if (kind === "check") {
    const path = `/dpdpa?${new URLSearchParams({ check: id })}`;
    const user = await permitted("dpdpa", path, "The DPDPA readiness check is not available to you.");
    const viewer = dpdpaViewer(user);
    const run = await runByJob(id);
    if (!run || !owns(viewer, run)) back("/dpdpa", { error: "That check is not one of yours." });
    if (run!.status !== "complete") back("/dpdpa", { check: id, error: "Ask once the check has finished." });
    const bands = bandsOf(run!);
    const { query, created } = await requestHelp({
      source: "readiness",
      link: checkLink(id),
      topic: `Help with DPDPA readiness: ${run!.site}`,
      message: `Asked for help from the readiness preview. ${previewSummary(run!)}.`,
      name: user.name,
      email: user.email,
      organisation: run!.organisationName ?? "",
      data: {
        website: run!.url,
        preview: previewSummary(run!),
        areas: Object.fromEntries(READINESS_AREAS.filter((area) => bands[area.key]).map((area) => [area.name, BAND[bands[area.key]].name])),
        check: id,
      },
      submittedBy: user.email,
      submittedRole: user.role,
    });
    await record(actorOf(user), "queries.help_requested", query.ref, { check: id, site: run!.site, created });
    revalidatePath("/queries");
    back("/dpdpa", { check: id, saved: `Sent. ${query.ref} is with the PineBrook team; its status shows here and in Services.` });
  }

  const path = `/dpdpa/scans/${encodeURIComponent(id)}`;
  const user = await permitted("dpdpa.scan", path, "Only clients and the PineBrook team can ask about a report.");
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
  back(path, { saved: `Sent. ${query.ref} is with the PineBrook team; its status shows here and in Services.` });
}

/** A guest asks for client access in one click, instead of writing an email. */
export async function askForAccess() {
  const user = await permitted("dpdpa", "/dpdpa", "The DPDPA readiness check is not available to you.");
  const { query, created } = await requestHelp({
    source: "readiness",
    link: `access:${user.email}`,
    topic: "Client access for the full DPDPA report",
    message: "Asked from the readiness preview for client access: the full report, findings and fixes.",
    name: user.name,
    email: user.email,
    data: { asked: "Client access", role: user.role },
    submittedBy: user.email,
    submittedRole: user.role,
  });
  await record(actorOf(user), "queries.help_requested", query.ref, { access: true, created });
  revalidatePath("/queries");
  back("/dpdpa", { saved: `Sent. ${query.ref} asks for client access; an admin will set you up.` });
}
