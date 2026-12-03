"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { assertPublicTarget } from "@/lib/uptime/check";
import {
  addNote,
  countMonitors,
  insertMonitor,
  removeMonitor,
  runAllChecks,
  setMonitorArchived,
  setMonitorPaused,
  updateMonitor,
} from "@/lib/uptime/engine";
import type { MonitorConfig } from "@/lib/uptime/types";
import { appPath } from "@/lib/paths";

const MAX_MONITORS = 50;

async function requireMember() {
  return actorOf(await requirePermission("uptime", "Only employees and admins can change the uptime monitor."));
}

function refresh() {
  revalidatePath(appPath("/uptime"));
  revalidatePath(appPath("/status"));
}

const clamp = (value: FormDataEntryValue | null, min: number, max: number, fallback: number) => {
  const number = Number(value);
  return Number.isFinite(number) && value !== null && value !== "" ? Math.min(max, Math.max(min, Math.round(number))) : fallback;
};

/** Reads and checks the monitor form. `fail` redirects back to the form with the message. */
async function readForm(form: FormData, fail: (message: string) => never) {
  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 80);
  let url = String(form.get("url") ?? "").trim();
  if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = `https://${url}`;
  if (!name) fail("Give the monitor a name.");
  if (!url) fail("Enter the URL to check.");

  try {
    url = (await assertPublicTarget(url)).toString();
  } catch (error) {
    fail(error instanceof Error && !("code" in error) ? `${error.message}.` : "That host name does not resolve.");
  }

  const expect = String(form.get("expect") ?? "");
  return {
    name,
    url,
    method: form.get("method") === "HEAD" ? ("HEAD" as const) : ("GET" as const),
    expect: expect ? clamp(expect, 100, 599, 200) : null,
    keyword: String(form.get("keyword") ?? "")
      .trim()
      .slice(0, 200),
    timeoutMs: clamp(form.get("timeout"), 1, 30, 10) * 1000,
    slowMs: clamp(form.get("slow"), 50, 30000, 1000),
    public: form.get("public") === "on",
  };
}

const back = (query: Record<string, string>, hash = ""): never => redirect(appPath(`/uptime?${new URLSearchParams(query)}${hash}`));

/** Runs a change and sends the person back to /uptime with its result. Refusals become a message, not an error page. */
async function run(work: () => Promise<string | void>) {
  let saved: string | void;
  try {
    saved = await work();
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  refresh();
  back(saved ? { saved } : {});
}

export async function createMonitor(form: FormData) {
  const actor = await requireMember();
  const fail = (message: string): never => back({ formError: message }, "#new");
  const input = await readForm(form, fail);
  if ((await countMonitors()) >= MAX_MONITORS) fail(`The limit is ${MAX_MONITORS} monitors.`);

  const config: MonitorConfig = { id: randomUUID().slice(0, 8), ...input, paused: false, archived: false, createdAt: Date.now() };
  await insertMonitor(config);
  await record(actor, "uptime.monitor_created", config.id, { name: config.name, url: config.url, public: config.public });
  await runAllChecks();
  refresh();
  redirect(appPath("/uptime"));
}

export async function editMonitor(form: FormData) {
  const actor = await requireMember();
  const id = String(form.get("id") ?? "");
  const input = await readForm(form, (message) => back({ edit: id, formError: message }, "#new"));
  if (!(await updateMonitor({ id, ...input }))) back({ error: "That monitor was archived or deleted by someone else." });
  await record(actor, "uptime.monitor_edited", id, { name: input.name, url: input.url, public: input.public });
  refresh();
  back({ saved: `Saved ${input.name}.` });
}

/** The team archives: the monitor stops being checked and leaves every list but the archive. */
export async function archiveMonitor(form: FormData) {
  await run(async () => {
    const actor = await requireMember();
    const id = String(form.get("id") ?? "");
    if (!(await setMonitorArchived(id, true))) throw new Refusal("That monitor is already archived or was deleted.");
    await record(actor, "uptime.monitor_archived", id);
    // Closes any incident left open on it.
    await runAllChecks();
    return "Monitor archived. Restore it from Archived monitors.";
  });
}

export async function restoreMonitor(form: FormData) {
  await run(async () => {
    const actor = await requireMember();
    const id = String(form.get("id") ?? "");
    if ((await countMonitors()) >= MAX_MONITORS) throw new Refusal(`The limit is ${MAX_MONITORS} monitors. Archive another first.`);
    if (!(await setMonitorArchived(id, false))) throw new Refusal("That monitor is not archived any more.");
    await record(actor, "uptime.monitor_restored", id);
    return "Monitor restored.";
  });
}

export async function setPaused(form: FormData) {
  const actor = await requireMember();
  const paused = form.get("paused") === "true";
  await setMonitorPaused(String(form.get("id")), paused);
  await record(actor, paused ? "uptime.monitor_paused" : "uptime.monitor_resumed", String(form.get("id")));
  refresh();
}

/** Deleting is for admins only, here and everywhere else. */
export async function deleteMonitor(form: FormData) {
  await run(async () => {
    const admin = await requirePermission("delete", "Only admins can delete. Archive the monitor instead.");
    const id = String(form.get("id") ?? "");
    const name = await removeMonitor(id);
    if (!name) throw new Refusal("That monitor was already deleted.");
    await record(actorOf(admin), "uptime.monitor_deleted", id, { name });
    return `Deleted ${name} and its history.`;
  });
}

export async function checkNow() {
  const actor = await requireMember();
  await runAllChecks();
  await record(actor, "uptime.checks_run");
  refresh();
}

export async function postUpdate(form: FormData) {
  const actor = await requireMember();
  const text = String(form.get("text") ?? "")
    .trim()
    .slice(0, 500);
  if (text) {
    await addNote(String(form.get("id")), text);
    await record(actor, "uptime.incident_update", String(form.get("id")), { text });
  }
  refresh();
}
