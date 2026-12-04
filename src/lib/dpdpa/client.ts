import "server-only";
import { createHmac } from "node:crypto";
import { cache } from "react";
import type { ChildrenData, ControlDefinition, JobView, LawExcerpt, ReportView, ScanPage, ScanSummary, TrackerGrid } from "./types";

// The scanner runs as its own service (Python and Chromium, which Vercel cannot host). Only this
// server talks to it; browsers never see DPDP_API_URL or the secret.
const API_URL = (process.env.DPDP_API_URL ?? "").replace(/\/+$/, "");
const SECRET = process.env.DPDP_API_AUTH_SECRET ?? "";
const STAFF_DOMAIN = (process.env.DPDP_STAFF_EMAIL_DOMAIN ?? "pinebrooktechnologies.com").toLowerCase();

export const dpdpaConfigured = Boolean(API_URL);

const b64 = (value: string | Buffer) => Buffer.from(value).toString("base64url");

/**
 * The short-lived HS256 token the scanner checks (src/dpdp_readiness/api/auth.py): issuer
 * dpdp-frontend, audience dpdp-api, at most 300 s, and a staff-domain email. Accounts decides who
 * may see what, so every call goes out as the Accounts service; `sub` names the person for its logs.
 */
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
  // In production the scanner is never called unsigned: without the secret it would answer to anyone, or refuse every call.
  if (!SECRET && process.env.NODE_ENV === "production") {
    throw new ScannerError(503, "not_configured", "The DPDPA scanner is not connected.", "Set DPDP_API_AUTH_SECRET.");
  }
  const headers = new Headers(init.headers);
  if (SECRET) headers.set("authorization", `Bearer ${token(caller.email, caller.admin ? "admin" : "staff")}`);
  try {
    return await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
  } catch {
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

/** Whether the scanner takes new scans. Unreachable counts as no. */
export async function scansEnabled() {
  if (!API_URL) return false;
  try {
    const response = await fetch(`${API_URL}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(5_000) });
    const body = (await response.json()) as { scans_enabled?: boolean };
    return response.ok && body.scans_enabled !== false;
  } catch {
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

/** Every scan of a domain, with and without "www.", newest first. The API matches sites exactly. */
export async function scansForDomain(caller: Caller, domain: string): Promise<ScanSummary[]> {
  const bare = domain.replace(/^www\./, "");
  const pages = await Promise.all([bare, `www.${bare}`].map((site) => listScans(caller, { site, limit: 100 })));
  return pages
    .flatMap((page) => page.items)
    .sort((a, b) => b.scanned_at.localeCompare(a.scanned_at));
}

export const getScan = (caller: Caller, id: string) => json<ReportView>(caller, `/api/scans/${encodeURIComponent(id)}`);
export const getTrackers = (caller: Caller, id: string) => json<TrackerGrid>(caller, `/api/scans/${encodeURIComponent(id)}/trackers`);

/**
 * The scanner's catalogue and the law text change only when the scanner is deployed, so a few minutes
 * of memory saves its slowest page two round trips. A failure is never kept, and every caller sees
 * the same answer for the same key, so the catalogue is not per person.
 */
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

// Within one render the page and syncRuns both ask for the same job: one call to the scanner serves both.
const jobOnce = cache((email: string, admin: boolean, id: string) => json<JobView>({ email, admin }, `/api/jobs/${encodeURIComponent(id)}`));
export const getJob = (caller: Caller, id: string) => jobOnce(caller.email, caller.admin, id);
export const listJobs = (caller: Caller, limit = 10) => json<JobView[]>(caller, `/api/jobs?limit=${limit}`);
export const cancelJob = (caller: Caller, id: string) =>
  json<JobView>(caller, `/api/jobs/${encodeURIComponent(id)}/cancel`, { method: "POST" });

/** The text of the Act and Rules behind each reference, as the scanner's own "What we check" shows it. */
export async function getLaw(caller: Caller, refs: string[]): Promise<Map<string, LawExcerpt>> {
  const unique = [...new Set(refs)].slice(0, 50);
  if (!unique.length) return new Map();
  const params = new URLSearchParams(unique.map((ref) => ["ref", ref]));
  return remembered(`law?${params}`, async () => {
    const excerpts = await json<LawExcerpt[]>(caller, `/api/law?${params}`);
    return new Map(excerpts.map((excerpt) => [excerpt.ref, excerpt]));
  });
}

/**
 * The customer report as a PDF, which the scanner renders from its own report page and keeps once
 * made. The first one for a scan can take most of a minute.
 */
export function scanPdf(caller: Caller, id: string) {
  const origin = process.env.DPDP_REPORT_ORIGIN;
  return call(caller, `/api/scans/${encodeURIComponent(id)}/pdf`, origin ? { headers: { "X-Frontend-Origin": origin } } : {}, 58_000);
}

export function startScan(caller: Caller, url: string, attest: boolean, childrenData: ChildrenData) {
  return json<JobView>(caller, "/api/jobs", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url, attest, children_data: childrenData }),
  });
}

/** An evidence file (a screenshot, a saved page) as the scanner serves it. */
export function evidenceFile(caller: Caller, id: string, path: string) {
  return call(caller, `/api/scans/${encodeURIComponent(id)}/evidence/file?${new URLSearchParams({ path })}`);
}

/** Whether a scanned site belongs to a client organisation's email domain. */
export function siteMatches(site: string, domain: string | null) {
  if (!domain) return false;
  const host = site.toLowerCase().replace(/^www\./, "");
  const own = domain.toLowerCase().replace(/^www\./, "");
  return host === own || host.endsWith(`.${own}`);
}
