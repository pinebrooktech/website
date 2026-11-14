"use server";

import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { ScannerError, cancelJob, startScan } from "@/lib/dpdpa/client";
import { actorOf, requirePermission, Refusal } from "@/lib/session";

const back = (path: string, query: Record<string, string>): never => redirect(`${path}?${new URLSearchParams(query)}`);

/** Starting a scan is for the team. The scanner checks the address itself and refuses private ones. */
export async function startDpdpaScan(form: FormData) {
  let user;
  try {
    user = await requirePermission("dpdpa.full", "Only employees and admins can start scans.");
  } catch (error) {
    if (error instanceof Refusal) back("/dpdpa", { error: error.message });
    throw error;
  }
  let url = String(form.get("url") ?? "").trim().slice(0, 2048);
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  const children = form.get("children");
  const childrenData = children === "yes" || children === "no" ? children : "unsure";
  if (!url) back("/dpdpa", { error: "Enter the website address to scan." });
  if (form.get("attest") !== "on") back("/dpdpa", { error: "Confirm that PineBrook may assess this site." });

  let jobId: string;
  try {
    const job = await startScan({ email: user!.email, admin: user!.role === "admin" }, url, true, childrenData);
    jobId = job.job_id;
    await record(actorOf(user!), "dpdpa.scan_started", url, { job: job.job_id, childrenData });
  } catch (error) {
    if (error instanceof ScannerError) back("/dpdpa", { error: error.hint ? `${error.message} ${error.hint}` : error.message });
    throw error;
  }
  redirect(`/dpdpa/jobs/${encodeURIComponent(jobId!)}`);
}

export async function cancelDpdpaScan(form: FormData) {
  const id = String(form.get("id") ?? "");
  let user;
  try {
    user = await requirePermission("dpdpa.full", "Only employees and admins can cancel scans.");
    await cancelJob({ email: user.email, admin: user.role === "admin" }, id);
    await record(actorOf(user), "dpdpa.scan_cancelled", id);
  } catch (error) {
    if (error instanceof Refusal || error instanceof ScannerError) back(`/dpdpa/jobs/${encodeURIComponent(id)}`, { error: error.message });
    throw error;
  }
  redirect(`/dpdpa/jobs/${encodeURIComponent(id)}`);
}
