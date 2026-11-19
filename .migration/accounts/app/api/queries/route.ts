import { createHash, timingSafeEqual } from "node:crypto";
import { record } from "@/lib/audit";
import { addQuery, purgeIfDue } from "@/lib/queries";

// Where the website's forms send their submissions, server to server. The website's server sends
// `Authorization: Bearer $QUERIES_INTAKE_SECRET`, so the secret never reaches a browser. The whole
// submission is kept in the queries table and goes nowhere else.

export const dynamic = "force-dynamic";

const MAX_BYTES = 64 * 1024;
const MAX_FIELDS = 100;

/** Field names the website may use for each column. Anything else is kept in the query's data. */
const FIELDS = {
  name: ["name", "full_name", "fullName"],
  email: ["email", "email_address", "emailAddress"],
  organisation: ["organisation", "organization", "company", "org"],
  phone: ["phone", "mobile", "phone_number", "phoneNumber"],
  topic: ["topic", "subject", "service", "interest"],
  message: ["message", "details", "comments", "requirement"],
  form: ["form", "form_name", "formName", "source"],
} as const;

function authorised(header: string | null) {
  const secret = process.env.QUERIES_INTAKE_SECRET;
  if (!secret || secret.length < 24) return false;
  const given = (header ?? "").replace(/^Bearer\s+/i, "");
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(given), digest(secret));
}

/** Flattens to strings, numbers, booleans and lists of them, clipped, so a stray payload cannot grow the row. */
function clean(value: unknown, depth = 0): unknown {
  if (value === null || typeof value === "boolean" || typeof value === "number") return value;
  if (typeof value === "string") return value.slice(0, 5000);
  if (Array.isArray(value)) return value.slice(0, 50).map((entry) => clean(entry, depth + 1));
  if (typeof value === "object" && depth < 3)
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .slice(0, MAX_FIELDS)
        .map(([key, entry]) => [key.slice(0, 80), clean(entry, depth + 1)]),
    );
  return String(value).slice(0, 5000);
}

export async function POST(request: Request) {
  if (!authorised(request.headers.get("authorization"))) {
    return Response.json({ error: "Not authorised." }, { status: 401 });
  }
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return Response.json({ error: "The submission is too large." }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    const type = request.headers.get("content-type") ?? "";
    body = type.includes("application/x-www-form-urlencoded")
      ? Object.fromEntries(new URLSearchParams(raw))
      : (JSON.parse(raw) as Record<string, unknown>);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("not an object");
  } catch {
    return Response.json({ error: "Send a JSON object or form fields." }, { status: 400 });
  }

  const data = clean(body) as Record<string, unknown>;
  const pick = (names: readonly string[]) => {
    for (const name of names) if (typeof data[name] === "string" && (data[name] as string).trim()) return (data[name] as string).trim();
    return "";
  };
  const email = pick(FIELDS.email);
  const message = pick(FIELDS.message);
  const form = pick(FIELDS.form);
  if (!email && !pick(FIELDS.phone)) return Response.json({ error: "Include an email or a phone number." }, { status: 422 });

  const query = await addQuery({
    source: "website",
    tracked: true,
    requested: form === "readiness-booking",
    topic: pick(FIELDS.topic) || form || "Website enquiry",
    name: pick(FIELDS.name),
    email,
    organisation: pick(FIELDS.organisation),
    phone: pick(FIELDS.phone),
    message,
    data,
  });
  await record(null, "queries.received", query.ref, { source: "website", form: form || null, topic: query.topic });
  const expired = await purgeIfDue();
  if (expired) await record(null, "queries.expired", null, { deleted: expired, olderThanDays: 90 });
  return Response.json({ ok: true, ref: query.ref, track: query.track }, { status: 201 });
}
