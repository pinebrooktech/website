import "server-only";
import { createHmac } from "node:crypto";
import { cache } from "react";
import type { ChildrenData, ControlDefinition, GapReportView, JobView, LawExcerpt, ReportView, ScanPage, TrackerGrid } from "./types";

const API_URL = (process.env.DPDP_API_URL ?? "").replace(/\/+$/, "");
const SECRET = process.env.DPDP_API_AUTH_SECRET ?? "";
const STAFF_DOMAIN = (process.env.DPDP_STAFF_EMAIL_DOMAIN ?? "pinebrooktechnologies.com").toLowerCase();

export const dpdpaConfigured = Boolean(API_URL);

const b64 = (value: string | Buffer) => Buffer.from(value).toString("base64url");

function token(person: string, role: "admin" | "staff") {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const claims = b64(
    JSON.stringify({ iss: "dpdp-frontend", aud: "dpdp-api", sub: person, email: `accounts@${STAFF_DOMAIN}`, role, iat: now, exp: now + 120 }),
  );
  const signature = createHmac("sha256", SECRET).update(`${header}.${claims}`).digest("base64url");
  return `${header}.${claims}.${signature}`;
}

export class ScannerError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly hint: string | null = null,
  ) {
    super(message);
  }
}

export type Caller = { email: string; admin: boolean };

async function call(caller: Caller, path: string, init: RequestInit = {}, timeoutMs = 20_000): Promise<Response> {
  if (!API_URL) throw new ScannerError(503, "not_configured", "The DPDPA scanner is not connected.", "Set DPDP_API_URL.");
  if (!SECRET && process.env.NODE_ENV === "production") {
    throw new ScannerError(503, "not_configured", "The DPDPA scanner is not connected.", "Set DPDP_API_AUTH_SECRET.");
  }
  const headers = new Headers(init.headers);
  if (SECRET) headers.set("authorization", `Bearer ${token(caller.email, caller.admin ? "admin" : "staff")}`);
  try {
    return await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
  } catch (cause) {
    console.error("DPDPA scanner request failed", { url: API_URL, path: path.split("?")[0], cause });
    throw new ScannerError(503, "unreachable", "The DPDPA scanner could not be reached.", "Try again in a minute.");
  }
}

async function json<T>(caller: Caller, path: string, init?: RequestInit): Promise<T> {
  const response = await call(caller, path, init);
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: { code?: string; message?: string; hint?: string | null } };
    throw new ScannerError(
      response.status,
      body.error?.code ?? "error",
      body.error?.message ?? `The scanner answered ${response.status}.`,
      body.error?.hint ?? null,
    );
  }
  return (await response.json()) as T;
}

export async function scansEnabled() {
  if (!API_URL) return false;
  try {
    const response = await fetch(`${API_URL}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    const body = (await response.json()) as { scans_enabled?: boolean };
    if (response.ok && body.scans_enabled !== false) return true;
    console.error("DPDPA scanner health check refused", { url: API_URL, status: response.status, scans_enabled: body.scans_enabled });
    return false;
  } catch (cause) {
    console.error("DPDPA scanner health check failed", { url: API_URL, cause });
    return false;
  }
}

export function listScans(caller: Caller, query: { site?: string; cursor?: string; limit?: number } = {}) {
  const params = new URLSearchParams();
  if (query.site) params.set("site", query.site);
  if (query.cursor) params.set("cursor", query.cursor);
  params.set("limit", String(query.limit ?? 25));
  return json<ScanPage>(caller, `/api/scans?${params}`);
}

export const getScan = (caller: Caller, id: string) => json<ReportView>(caller, `/api/scans/${encodeURIComponent(id)}`);
export const getGapReport = (caller: Caller, id: string) => json<GapReportView>(caller, `/api/scans/${encodeURIComponent(id)}/gap-report`);
export const getTrackers = (caller: Caller, id: string) => json<TrackerGrid>(caller, `/api/scans/${encodeURIComponent(id)}/trackers`);

const CATALOGUE_TTL_MS = 5 * 60_000;
const catalogue = new Map<string, { at: number; value: Promise<unknown> }>();
function remembered<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = catalogue.get(key);
  if (hit && Date.now() - hit.at < CATALOGUE_TTL_MS) return hit.value as Promise<T>;
  const value = load();
  catalogue.set(key, { at: Date.now(), value });
  if (catalogue.size > 32) catalogue.delete(catalogue.keys().next().value!);
  value.catch(() => {
    if (catalogue.get(key)?.value === value) catalogue.delete(key);
  });
  return value;
}

export const getControls = (caller: Caller) => remembered("controls", () => json<ControlDefinition[]>(caller, "/api/controls"));

const jobOnce = cache((email: string, admin: boolean, id: string) => json<JobView>({ email, admin }, `/api/jobs/${encodeURIComponent(id)}`));
export const getJob = (caller: Caller, id: string) => jobOnce(caller.email, caller.admin, id);
export const cancelJob = (caller: Caller, id: string) =>
  json<JobView>(caller, `/api/jobs/${encodeURIComponent(id)}/cancel`, { method: "POST" });

export async function getLaw(caller: Caller, refs: string[]): Promise<Map<string, LawExcerpt>> {
  const unique = [...new Set(refs)].slice(0, 50);
  if (!unique.length) return new Map();
  const params = new URLSearchParams(unique.map((ref) => ["ref", ref]));
  return remembered(`law?${params}`, async () => {
    const excerpts = await json<LawExcerpt[]>(caller, `/api/law?${params}`);
    return new Map(excerpts.map((excerpt) => [excerpt.ref, excerpt]));
  });
}

export function scanPdf(caller: Caller, id: string, report: "full" | "gap" = "full") {
  const origin = process.env.DPDP_REPORT_ORIGIN;
  return call(caller, `/api/scans/${encodeURIComponent(id)}/pdf${report === "gap" ? "?report=gap" : ""}`, origin ? { headers: { "X-Frontend-Origin": origin } } : {}, 58_000);
}

export function startScan(caller: Caller, url: string, attest: boolean, childrenData: ChildrenData) {
  return json<JobView>(caller, "/api/jobs", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url, attest, children_data: childrenData }),
  });
}

export function evidenceFile(caller: Caller, id: string, path: string) {
  return call(caller, `/api/scans/${encodeURIComponent(id)}/evidence/file?${new URLSearchParams({ path })}`);
}
