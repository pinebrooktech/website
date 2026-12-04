import { record } from "@/lib/audit";
import { addQuery, purgeIfDue } from "@/lib/queries";
import { limited } from "@/lib/ratelimit";

// Every form on the marketing site posts here. The enquiry goes straight into the queries table, where the team reads it under
// Queries, and nowhere else: no spreadsheet, email or third-party service. Same-origin only, so no CORS headers are sent.

export const dynamic = "force-dynamic";

const FORMS = ["contact", "inquiry", "readiness-booking", "dpdpa-lead", "solution"];
const MAX_BYTES = 64 * 1024;
const PER_MINUTE = 10;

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

/** Flattens to strings, numbers, booleans and lists of them, clipped, so a stray payload cannot grow the row. */
function clean(value: unknown, depth = 0): unknown {
  if (value === null || typeof value === "boolean" || typeof value === "number") return value;
  if (typeof value === "string") return value.slice(0, 5000);
  if (Array.isArray(value)) return value.slice(0, 50).map((entry) => clean(entry, depth + 1));
  if (typeof value === "object" && depth < 3)
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .slice(0, 100)
        .map(([key, entry]) => [key.slice(0, 80), clean(entry, depth + 1)]),
    );
  return String(value).slice(0, 5000);
}

const fail = (status: number, message: string, headers?: HeadersInit) => Response.json({ message }, { status, headers });

export async function POST(request: Request) {
  if (limited(request, "inquire", PER_MINUTE)) return fail(429, "Too many requests. Please wait a minute and try again.", { "Retry-After": "60" });

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, "The submission is too large.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = {};
  }
  const body = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};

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
  const form = typeof body.form === "string" && FORMS.includes(body.form) ? body.form : isLead ? "dpdpa-lead" : "inquiry";

  // A "lead" is a checklist or guide request from a DPDPA page: name, organisation and sector are optional and there is no
  // phone number. A full enquiry needs name, company and phone. Both need a valid work email, so the team can always reply.
  if (!isLead && (!firstname || !companyName || !phoneExtension || !phoneNumber)) return fail(400, "First name, Company, and Phone number are required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, "A valid work email is required.");
  if (body.consent !== true) return fail(400, "Please tick the consent box so we can use your details to reply.");

  const details = cleanDetails(body.details);
  const phone = phoneNumber ? `${phoneExtension} ${phoneNumber}`.trim() : "";
  const resolvedTopic = topic || (isLead ? "DPDPA guide request" : "Website enquiry");
  const data = clean({
    form,
    name: [firstname, lastname].filter(Boolean).join(" "),
    email,
    organisation: companyName,
    phone,
    topic: resolvedTopic,
    // Everything the form sent, as sent, for the full record.
    firstname,
    lastname,
    location,
    sector,
    page,
    kind: isLead ? "lead" : "inquiry",
    consent: "Given on the form, per pinebrooktechnologies.com/privacy",
    ...(details ? { readiness: details } : {}),
  }) as Record<string, unknown>;

  try {
    const query = await addQuery({
      source: "website",
      tracked: true,
      requested: form === "readiness-booking",
      topic: resolvedTopic,
      name: [firstname, lastname].filter(Boolean).join(" "),
      email,
      organisation: companyName,
      phone,
      data,
    });
    await record(null, "queries.received", query.ref, { source: "website", form, topic: query.topic });
    const expired = await purgeIfDue();
    if (expired) await record(null, "queries.expired", null, { deleted: expired, olderThanDays: 90 });
    // The reference and tracking token let this visitor's browser follow the enquiry (/api/inquire-status).
    return Response.json({ success: true, ref: query.ref, track: query.track });
  } catch (error) {
    console.error("Enquiry not saved:", error instanceof Error ? error.message : error);
    return fail(502, "We could not send your enquiry. Please try again, or email info@pinebrooktechnologies.com.");
  }
}

export function GET() {
  return fail(405, "Method Not Allowed", { Allow: "POST" });
}
