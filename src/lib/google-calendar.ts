import "server-only";
import type { Interval, callEvent } from "@/lib/expert-slots";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/calendar/v3";
const TIMEOUT_MS = 10_000;

export class CalendarError extends Error {}

export const calendarConfigured = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.GOOGLE_CALENDAR_REFRESH_TOKEN);

const calendarId = () => process.env.GOOGLE_CALENDAR_ID || "primary";

let token: { value: string; expiresAt: number } | null = null;

async function accessToken() {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.AUTH_GOOGLE_ID ?? "",
      client_secret: process.env.AUTH_GOOGLE_SECRET ?? "",
      refresh_token: process.env.GOOGLE_CALENDAR_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new CalendarError(`Google sign-in for the calendar failed with ${response.status}.`);
  const body = (await response.json()) as { access_token: string; expires_in: number };
  token = { value: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
  return token.value;
}

async function call<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new CalendarError(`Google Calendar answered ${response.status}.`);
  return (await response.json()) as T;
}

export async function busyTimes(window: Interval): Promise<Interval[]> {
  const body = await call<{ calendars?: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }> }>("/freeBusy", {
    timeMin: window.start.toISOString(),
    timeMax: window.end.toISOString(),
    items: [{ id: calendarId() }],
  });
  const calendar = Object.values(body.calendars ?? {})[0];
  if (!calendar || calendar.errors?.length) throw new CalendarError("Google Calendar returned no free and busy times.");
  return (calendar.busy ?? []).map((block) => ({ start: new Date(block.start), end: new Date(block.end) }));
}

export async function createCallEvent(event: ReturnType<typeof callEvent>): Promise<{ eventId: string; meetLink: string }> {
  const body = await call<{ id?: string; hangoutLink?: string }>(`/calendars/${encodeURIComponent(calendarId())}/events?conferenceDataVersion=1&sendUpdates=all`, event);
  if (!body.id || !body.hangoutLink) throw new CalendarError("Google Calendar created the event without a video link.");
  return { eventId: body.id, meetLink: body.hangoutLink };
}
