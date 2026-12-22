import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
process.env.AUTH_GOOGLE_ID = "client-id";
process.env.AUTH_GOOGLE_SECRET = "client-secret";
process.env.GOOGLE_CALENDAR_REFRESH_TOKEN = "refresh-token";
const { EXPERT_EMAIL, CALL_ZONE, bookableSlots, bookingWindow, callEvent, dayOf, timeOf } = await import("../../src/lib/expert-slots.ts");
const { CalendarError, busyTimes, calendarConfigured, createCallEvent } = await import("../../src/lib/google-calendar.ts");

const IST_MS = 330 * 60_000;
const ist = (slot) => new Date(slot.start.getTime() + IST_MS);

test("slots are 30-minute weekday calls between 10:00 and 17:00 IST, at least 24 hours out", () => {
  const now = new Date("2026-12-22T10:00:00Z");
  const slots = bookableSlots(now, []);
  assert.equal(slots[0].start.toISOString(), "2026-12-23T10:00:00.000Z", "the first slot is 15:30 IST on the day after, 24 hours out");
  for (const slot of slots) {
    const local = ist(slot);
    const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
    assert.ok(local.getUTCDay() >= 1 && local.getUTCDay() <= 5, `weekend slot ${slot.start.toISOString()}`);
    assert.ok(minutes >= 600 && minutes <= 990, `slot outside hours ${slot.start.toISOString()}`);
    assert.equal(slot.end.getTime() - slot.start.getTime(), 30 * 60_000);
    assert.ok(slot.start.getTime() - now.getTime() >= 24 * 60 * 60_000);
  }
  const days = new Set(slots.map((slot) => ist(slot).toISOString().slice(0, 10)));
  assert.equal(days.size, 10, "ten working days are offered");
});

test("busy time removes only the slots it overlaps", () => {
  const now = new Date("2026-12-22T10:00:00Z");
  const busy = [{ start: new Date("2026-12-24T04:00:00Z"), end: new Date("2026-12-24T05:00:00Z") }];
  const starts = bookableSlots(now, busy).map((slot) => slot.start.toISOString());
  assert.ok(!starts.includes("2026-12-24T04:30:00.000Z"), "the 10:00 IST slot overlaps the busy block");
  assert.ok(starts.includes("2026-12-24T05:00:00.000Z"), "the 10:30 IST slot starts when the busy block ends");
});

test("labels are in IST and the window covers every offered slot", () => {
  const now = new Date("2026-12-22T10:00:00Z");
  const window = bookingWindow(now);
  const slots = bookableSlots(now, []);
  assert.equal(CALL_ZONE, "Asia/Kolkata");
  assert.match(timeOf(slots.find((slot) => ist(slot).getUTCHours() === 10 && ist(slot).getUTCMinutes() === 0)), /10:00\s*am IST/);
  assert.ok(dayOf(slots[0]).length > 0);
  for (const slot of slots) assert.ok(slot.end <= window.end);
});

test("the event invites the expert and the client with a video room", () => {
  const event = callEvent({
    start: new Date("2026-12-23T10:00:00Z"),
    end: new Date("2026-12-23T10:30:00Z"),
    summary: "PineBrook expert call: example.com",
    description: "DPDPA readiness call",
    clientEmail: "client@example.com",
    requestId: "req-1",
  });
  assert.deepEqual(event.attendees, [{ email: EXPERT_EMAIL }, { email: "client@example.com" }]);
  assert.equal(event.start.timeZone, CALL_ZONE);
  assert.equal(event.conferenceData.createRequest.conferenceSolutionKey.type, "hangoutsMeet");
  assert.equal(event.conferenceData.createRequest.requestId, "req-1");
});

test("the calendar client refreshes its token, reads busy times and creates the event with a video link", async () => {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const href = String(url);
    calls.push({ href, init });
    if (href === "https://oauth2.googleapis.com/token") return Response.json({ access_token: "token-1", expires_in: 3600 });
    if (href.endsWith("/freeBusy")) {
      return Response.json({ calendars: { "host@example.com": { busy: [{ start: "2026-12-23T04:00:00Z", end: "2026-12-23T05:00:00Z" }] } } });
    }
    return Response.json({ id: "event-1", hangoutLink: "https://meet.google.com/abc-defg-hij" });
  };
  assert.equal(calendarConfigured, true);
  const busy = await busyTimes({ start: new Date("2026-12-22T10:00:00Z"), end: new Date("2026-12-30T10:00:00Z") });
  assert.equal(busy[0].start.toISOString(), "2026-12-23T04:00:00.000Z");
  const created = await createCallEvent(callEvent({ start: new Date("2026-12-23T10:00:00Z"), end: new Date("2026-12-23T10:30:00Z"), summary: "s", description: "d", clientEmail: "client@example.com", requestId: "r" }));
  assert.deepEqual(created, { eventId: "event-1", meetLink: "https://meet.google.com/abc-defg-hij" });
  const tokenCalls = calls.filter((call) => call.href.startsWith("https://oauth2.googleapis.com/token"));
  assert.equal(tokenCalls.length, 1, "the token is reused, not refreshed on every call");
  assert.match(tokenCalls[0].init.body.toString(), /grant_type=refresh_token/);
  const freeBusy = calls.find((call) => call.href.endsWith("/freeBusy"));
  assert.equal(freeBusy.init.headers.Authorization, "Bearer token-1");
  const insert = calls.find((call) => call.href.includes("/events?"));
  assert.match(insert.href, /calendars\/primary\/events\?conferenceDataVersion=1&sendUpdates=all$/);
  assert.equal(JSON.parse(insert.init.body).attendees.length, 2);
});

test("a failed calendar call and an event without a video link are both refused", async () => {
  globalThis.fetch = async () => new Response("denied", { status: 403 });
  await assert.rejects(busyTimes({ start: new Date(), end: new Date() }), (error) => error instanceof CalendarError);
  globalThis.fetch = async (url) =>
    String(url).endsWith("/events?conferenceDataVersion=1&sendUpdates=all") ? Response.json({ id: "event-2" }) : Response.json({ access_token: "t", expires_in: 3600 });
  await assert.rejects(
    createCallEvent(callEvent({ start: new Date(), end: new Date(), summary: "s", description: "d", clientEmail: "c@example.com", requestId: "r" })),
    (error) => error instanceof CalendarError && /video link/.test(error.message),
  );
});
