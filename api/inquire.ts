import type { IncomingMessage, ServerResponse } from "http";
import { guardOrigin } from "./_origin.js";

export interface VercelRequest extends IncomingMessage {
  query: Partial<Record<string, string | string[]>>;
  cookies: Partial<Record<string, string>>;
  body: any;
}

export interface VercelResponse extends ServerResponse {
  send: (body: any) => VercelResponse;
  json: (jsonBody: any) => VercelResponse;
  status: (statusCode: number) => VercelResponse;
  redirect: (statusOrUrl: string | number, url?: string) => VercelResponse;
}

/**
 * Every form on the site posts here, and this sends it on to PineBrook Accounts, where the team
 * reads it under Queries. Nothing else receives it: no spreadsheet, email or third-party service.
 * The secret stays on the server; the browser only ever talks to this site.
 *
 * Environment: QUERIES_INTAKE_SECRET (the same value as on Accounts) and, optionally,
 * ACCOUNTS_QUERIES_URL (default https://accounts.pinebrooktechnologies.com/api/queries).
 */

const ACCOUNTS_QUERIES_URL = process.env.ACCOUNTS_QUERIES_URL || "https://accounts.pinebrooktechnologies.com/api/queries";
const FORMS = ["contact", "inquiry", "readiness-booking", "dpdpa-lead", "solution"];

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** The readiness results sent with a booking: plain strings in plain objects, two levels deep. */
function cleanDetails(value: unknown, depth = 0): Record<string, unknown> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value) || depth > 1) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value).slice(0, 60)) {
    if (typeof entry === "string") out[key.slice(0, 200)] = entry.slice(0, 500);
    else if (typeof entry === "number" || typeof entry === "boolean") out[key.slice(0, 200)] = entry;
    else {
      const nested = cleanDetails(entry, depth + 1);
      if (nested) out[key.slice(0, 200)] = nested;
    }
  }
  return out;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Only the site's own pages may call this (api/_origin.ts).
  if (!guardOrigin(req, res)) return;
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const firstname = text(body.firstname, 80);
  const lastname = text(body.lastname, 80);
  const companyName = text(body.companyName, 160);
  const location = text(body.location, 120);
  const email = text(body.email, 254);
  const phoneExtension = text(body.phoneExtension, 8);
  const phoneNumber = text(body.phoneNumber, 20);
  const topic = text(body.topic, 120);
  const sector = text(body.sector, 80);
  const page = text(body.page, 200);
  const isLead = body.kind === "lead";
  const form = FORMS.includes(body.form) ? body.form : isLead ? "dpdpa-lead" : "inquiry";

  // A "lead" is a checklist or guide request from a DPDPA page: a work email is required, and name,
  // organisation and sector are optional. No phone number.
  if (isLead) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "A valid work email is required." });
    }
  } else if (!firstname || !companyName || !phoneExtension || !phoneNumber) {
    return res.status(400).json({ message: "First name, Company, and Phone number are required." });
  }
  if (body.consent !== true) {
    return res.status(400).json({ message: "Please tick the consent box so we can use your details to reply." });
  }

  const secret = process.env.QUERIES_INTAKE_SECRET;
  if (!secret) {
    console.error("QUERIES_INTAKE_SECRET is not set; the enquiry was not sent.");
    return res.status(500).json({ message: "We ran into an issue! Try again in some time." });
  }

  const details = cleanDetails(body.details);
  const name = [firstname, lastname].filter(Boolean).join(" ");
  const payload = {
    form,
    name,
    email,
    organisation: companyName,
    phone: phoneNumber ? `${phoneExtension} ${phoneNumber}`.trim() : "",
    topic: topic || (isLead ? "DPDPA guide request" : "Website enquiry"),
    // Everything the form sent, as sent, for the full record in Accounts.
    firstname,
    lastname,
    location,
    sector,
    page,
    kind: isLead ? "lead" : "inquiry",
    consent: "Given on the form, per pinebrooktechnologies.com/privacy",
    ...(details ? { readiness: details } : {}),
  };

  try {
    const response = await fetch(ACCOUNTS_QUERIES_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Accounts answered ${response.status}`);
    const result = (await response.json().catch(() => ({}))) as { ref?: string; track?: string };
    // The reference and tracking token let this visitor's browser follow the enquiry (api/inquire-status.ts).
    return res.status(200).json({ success: true, ref: result.ref ?? null, track: result.track ?? null });
  } catch (error) {
    console.error("Enquiry not delivered to Accounts:", error instanceof Error ? error.message : error);
    return res.status(502).json({ message: "We could not send your enquiry. Please try again, or email info@pinebrooktechnologies.com." });
  }
}
