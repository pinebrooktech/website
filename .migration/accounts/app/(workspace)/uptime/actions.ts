"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { actorOf, requirePermission } from "@/lib/session";
import { assertPublicTarget } from "@/lib/uptime/check";
import { addNote, countMonitors, insertMonitor, removeMonitor, runAllChecks, setMonitorPaused } from "@/lib/uptime/engine";
import type { MonitorConfig } from "@/lib/uptime/types";

const MAX_MONITORS = 50;

async function requireMember() {
  return actorOf(await requirePermission("uptime", "Only employees and admins can change the uptime monitor."));
}

function refresh() {
  revalidatePath("/uptime");
  revalidatePath("/status");
}

const clamp = (value: FormDataEntryValue | null, min: number, max: number, fallback: number) => {
  const number = Number(value);
  return Number.isFinite(number) && value !== null && value !== "" ? Math.min(max, Math.max(min, Math.round(number))) : fallback;
};

export async function createMonitor(form: FormData) {
  const actor = await requireMember();
  const fail = (message: string): never => redirect(`/uptime?error=${encodeURIComponent(message)}#new`);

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

  if ((await countMonitors()) >= MAX_MONITORS) fail(`The limit is ${MAX_MONITORS} monitors.`);

  const expect = String(form.get("expect") ?? "");
  const config: MonitorConfig = {
    id: randomUUID().slice(0, 8),
    name,
    url,
    method: form.get("method") === "HEAD" ? "HEAD" : "GET",
    expect: expect ? clamp(expect, 100, 599, 200) : null,
    keyword: String(form.get("keyword") ?? "")
      .trim()
      .slice(0, 200),
    timeoutMs: clamp(form.get("timeout"), 1, 30, 10) * 1000,
    slowMs: clamp(form.get("slow"), 50, 30000, 1000),
    public: form.get("public") === "on",
    paused: false,
    createdAt: Date.now(),
  };
  await insertMonitor(config);
  await record(actor, "uptime.monitor_created", config.id, { name: config.name, url: config.url, public: config.public });
  await runAllChecks();
  refresh();
  redirect("/uptime");
}

export async function setPaused(form: FormData) {
  const actor = await requireMember();
  const paused = form.get("paused") === "true";
  await setMonitorPaused(String(form.get("id")), paused);
  await record(actor, paused ? "uptime.monitor_paused" : "uptime.monitor_resumed", String(form.get("id")));
  refresh();
}

export async function deleteMonitor(form: FormData) {
  const actor = await requireMember();
  await removeMonitor(String(form.get("id")));
  await record(actor, "uptime.monitor_removed", String(form.get("id")));
  refresh();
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
