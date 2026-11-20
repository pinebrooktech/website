import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { database } from "@/lib/db";

/** Minutes a sign-in code stays valid. */
export const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 8;
const RESEND_WAIT_SECONDS = 60;

// One row per address. It outlives the code so the hourly send limit holds.
const db = database(`
  create table if not exists signin_codes (
    email text primary key,
    code_hash text not null,
    expires_at timestamptz not null,
    attempts integer not null default 0,
    last_sent_at timestamptz not null default now(),
    window_started_at timestamptz not null default now(),
    window_sends integer not null default 1
  )
`);

export const mailConfigured = Boolean(process.env.RESEND_API_KEY);

export function normaliseEmail(value: unknown) {
  const email = String(value ?? "").trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** "priya.negi@…" becomes "Priya Negi". Email sign-in carries no display name. */
export function nameFromEmail(email: string) {
  return email
    .split("@")[0]
    .split("+")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

// Codes are six digits, so the stored hash is keyed with AUTH_SECRET: the table alone cannot be searched for them.
function hash(email: string, code: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`${email}:${code}`).digest("hex");
}

/**
 * Stores a new code for the address and returns it, or null when one was sent under a minute ago
 * and is still valid, or when the address has had its codes for this hour.
 */
export async function issueCode(email: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const rows = await db.query<{ email: string }>(
    `insert into signin_codes (email, code_hash, expires_at)
     values ($1, $2, now() + make_interval(mins => $3))
     on conflict (email) do update set
       code_hash = excluded.code_hash,
       expires_at = excluded.expires_at,
       attempts = 0,
       last_sent_at = now(),
       window_started_at = case when signin_codes.window_started_at < now() - interval '1 hour' then now() else signin_codes.window_started_at end,
       window_sends = case when signin_codes.window_started_at < now() - interval '1 hour' then 1 else signin_codes.window_sends + 1 end
     where (signin_codes.expires_at <= now() or signin_codes.last_sent_at < now() - make_interval(secs => $4))
       and (signin_codes.window_started_at < now() - interval '1 hour' or signin_codes.window_sends < $5)
     returning email`,
    [email, hash(email, code), CODE_MINUTES, RESEND_WAIT_SECONDS, MAX_SENDS_PER_HOUR],
  );
  return rows.length ? code : null;
}

/** True once, for the right code, within its ten minutes and five tries. */
export async function verifyCode(email: string, code: string) {
  const rows = await db.query<{ code_hash: string }>(
    `update signin_codes set attempts = attempts + 1
     where email = $1 and expires_at > now() and attempts < $2
     returning code_hash`,
    [email, MAX_ATTEMPTS],
  );
  if (!rows.length) return false;
  const stored = Buffer.from(rows[0].code_hash);
  const given = Buffer.from(hash(email, code));
  if (stored.length !== given.length || !timingSafeEqual(stored, given)) return false;
  // Single use. A second request with the same code finds it expired.
  const used = await db.query<{ email: string }>(
    "update signin_codes set expires_at = now() where email = $1 and code_hash = $2 and expires_at > now() returning email",
    [email, rows[0].code_hash],
  );
  return used.length === 1;
}

/** Withdraws a code that could not be delivered, so the person can ask again straight away. */
export async function discardCode(email: string) {
  await db.query("update signin_codes set expires_at = now() where email = $1", [email]);
}

/** Sends the code through Resend's HTTP API. Without a key, development prints it to the server log instead. */
export async function sendCode(email: string, code: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    console.log(`Sign-in code for ${email}: ${code}`);
    return;
  }
  const response = await fetch(process.env.RESEND_API_URL ?? "https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "PineBrook Accounts <accounts@pinebrooktechnologies.com>",
      to: [email],
      // The code stays out of the subject: a subject shows in notifications and on lock screens.
      subject: "PineBrook Accounts sign-in code",
      text: [
        `Your PineBrook Accounts sign-in code is ${code}`,
        "",
        `It works once and expires in ${CODE_MINUTES} minutes.`,
        "If you did not ask for it, ignore this email. Nobody can sign in without the code.",
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Mail service answered ${response.status}`);
}
