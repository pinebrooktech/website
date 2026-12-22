import { record } from "@/lib/audit";
import { addQuery, purgeIfDue, websiteEnquiriesSince } from "@/lib/queries";
import { limited } from "@/lib/ratelimit";
import { fromOwnSite } from "@/lib/origin";
import { sendMail } from "@/lib/mail";
import { mailEnquiry } from "@/lib/services/inbox";
import { after } from "next/server";

export const dynamic = "force-dynamic";

const FORMS = ["contact", "inquiry", "readiness-booking", "dpdpa-lead", "solution"];
const MAX_BYTES = 64 * 1024;
const PER_MINUTE = 10;
const ACKS_PER_ADDRESS_PER_DAY = 3;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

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
  if (!fromOwnSite(request)) return fail(403, "Forbidden");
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
    const enquiry = {
      ref: query.ref,
      topic: query.topic,
      name: query.name,
      email,
      organisation: companyName,
      phone,
      message: [`Form: ${form}`, `Sector: ${sector || "-"}`, `Location: ${location || "-"}`, `Page: ${page || "-"}`].join("\n"),
    };
    after(async () => {
      const recent = await websiteEnquiriesSince(email, 24).catch((error: unknown) => {
        console.error("Enquiry count failed:", error instanceof Error ? error.message : error);
        return Number.POSITIVE_INFINITY;
      });
      await mailEnquiry(sendMail, enquiry, { notify: true, acknowledge: recent <= ACKS_PER_ADDRESS_PER_DAY, greetByName: false });
    });
    const expired = await purgeIfDue();
    if (expired) await record(null, "queries.expired", null, { deleted: expired, olderThanDays: 90 });
    return Response.json({ success: true, ref: query.ref, track: query.track });
  } catch (error) {
    console.error("Enquiry not saved:", error instanceof Error ? error.message : error);
    return fail(502, "We could not send your enquiry. Please try again, or email info@pinebrooktechnologies.com.");
  }
}

export function GET() {
  return fail(405, "Method Not Allowed", { Allow: "POST" });
}
