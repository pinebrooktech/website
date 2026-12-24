import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
process.env.AUTH_GOOGLE_ID = "client-id";
process.env.AUTH_GOOGLE_SECRET = "client-secret";
process.env.GOOGLE_CALENDAR_REFRESH_TOKEN = "refresh-token";
delete process.env.GOOGLE_CALENDAR_ID;
const { bookableStarts, bookingWindow, callLabel, dayKey, endOf, timeOf, upcomingCall } = await import("../../src/lib/expert-slots.ts");
const { CalendarError, busyTimes, createCallEvent } = await import("../../src/lib/google-calendar.ts");

const BHARAT = "bharats@pinebrooktechnologies.com";
const YASHVARDHAN = "yashvardhan.singh@pinebrooktechnologies.com";
const HOUR_MS = 3_600_000;
const plain = (value) => value.replace(/\s/g, " ");
const onDay = (starts, key) => starts.filter((start) => dayKey(start) === key).map((start) => plain(timeOf(start)));
const FULL_DAY = ["10:00 am", "10:45 am", "11:30 am", "12:15 pm", "1:00 pm", "1:45 pm", "2:30 pm", "3:15 pm", "4:00 pm", "4:45 pm", "5:30 pm"];
const block = (start, end) => ({ start: new Date(start), end: new Date(end) });

test("a free weekday offers 30-minute calls 45 minutes apart from 10 am to 6 pm IST", () => {
  const starts = bookableStarts(new Date("2026-12-24T14:00:00Z"), []);
  assert.deepEqual(onDay(starts, "2026-12-28"), FULL_DAY);
  assert.equal(endOf(starts.find((start) => dayKey(start) === "2026-12-28" && plain(timeOf(start)) === "5:30 pm")).toISOString(), "2026-12-28T12:30:00.000Z");
});

test("weekends are never offered and every start sits inside the free-time window", () => {
  const now = new Date("2026-12-24T18:29:00Z");
  const window = bookingWindow(now);
  const starts = bookableStarts(now, []);
  assert.ok(starts.length > 200);
  for (const start of starts) {
    assert.ok(![0, 6].includes(new Date(dayKey(start)).getUTCDay()), start.toISOString());
    assert.ok(start >= window.start && endOf(start) <= window.end, start.toISOString());
  }
});

test("a call needs 12 hours of notice, to the minute", () => {
  const at = (now) => onDay(bookableStarts(new Date(now), []), "2026-12-28");
  assert.deepEqual(at("2026-12-27T16:30:00Z"), FULL_DAY);
  assert.deepEqual(at("2026-12-27T16:31:00Z"), FULL_DAY.slice(1));
  assert.deepEqual(at("2026-12-27T19:30:00Z"), FULL_DAY.slice(4), "after midnight IST the same day is still offered");
});

test("15 minutes stay clear on both sides of anything on the calendar", () => {
  const now = new Date("2026-12-24T14:00:00Z");
  const without = (...gone) => FULL_DAY.filter((time) => !gone.includes(time));
  const booked = bookableStarts(now, [block("2026-12-28T05:15:00Z", "2026-12-28T05:45:00Z")]);
  assert.deepEqual(onDay(booked, "2026-12-28"), without("10:45 am"), "a booked call leaves its neighbours free");
  const overrun = bookableStarts(now, [block("2026-12-28T05:15:00Z", "2026-12-28T05:46:00Z")]);
  assert.deepEqual(onDay(overrun, "2026-12-28"), without("10:45 am", "11:30 am"), "a meeting that ends 14 minutes before a call blocks it");
});

test("labels are in IST and a call counts as upcoming until it ends", () => {
  assert.match(plain(callLabel(new Date("2026-12-28T05:15:00Z"))), /^Mon,? 28 Dec, 10:45 am to 11:15 am IST$/);
  const data = { callStart: "2026-12-28T05:15:00.000Z", meetLink: "https://meet.google.com/x" };
  assert.equal(upcomingCall(data, new Date("2026-12-28T05:44:00Z")).meetLink, "https://meet.google.com/x");
  assert.equal(upcomingCall(data, new Date("2026-12-28T05:45:00Z")), null);
  assert.equal(upcomingCall({ callStart: "nonsense" }, new Date()), null);
  assert.equal(upcomingCall(undefined, new Date()), null);
});

function google(answers) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const href = String(url);
    if (href.startsWith("https://oauth2.googleapis.com/")) {
      calls.push({ kind: "token", form: init.body.toString() });
      return Response.json({ access_token: "token-1", expires_in: 3600 });
    }
    const kind = href.endsWith("/freeBusy") ? "freeBusy" : "event";
    calls.push({ kind, href, authorization: init.headers.Authorization, body: JSON.parse(init.body) });
    return answers[kind]();
  };
  return calls;
}
const window = bookingWindow(new Date("2026-12-24T14:00:00Z"));
const event = { start: new Date("2026-12-28T05:15:00Z"), summary: "DPDPA Enquiries: example.com", description: "d", clientEmail: "client@example.com", requestId: "req-1" };

test("free time is read from the host and both experts, and the token is reused", async () => {
  const calls = google({
    freeBusy: () =>
      Response.json({ calendars: { primary: { busy: [] }, [BHARAT]: { busy: [{ start: "2026-12-28T04:30:00Z", end: "2026-12-28T05:00:00Z" }] }, [YASHVARDHAN]: { busy: [{ start: "2026-12-28T06:00:00Z", end: "2026-12-28T06:30:00Z" }] } } }),
  });
  assert.equal((await busyTimes(window)).length, 2);
  await busyTimes(window);
  assert.deepEqual(calls.map((call) => call.kind), ["token", "freeBusy", "freeBusy"]);
  assert.match(calls[0].form, /grant_type=refresh_token/);
  assert.equal(calls[1].authorization, "Bearer token-1");
  assert.deepEqual(calls[1].body.items, [{ id: "primary" }, { id: BHARAT }, { id: YASHVARDHAN }]);
});

test("an unreadable host calendar stops booking, an unreadable expert calendar does not", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  const errors = [{ reason: "notFound" }];
  google({ freeBusy: () => Response.json({ calendars: { primary: { errors }, [BHARAT]: { busy: [] }, [YASHVARDHAN]: { busy: [] } } }) });
  await assert.rejects(busyTimes(window), CalendarError);
  google({ freeBusy: () => Response.json({ calendars: { primary: { busy: [] }, [BHARAT]: { errors }, [YASHVARDHAN]: { busy: [] } } }) });
  assert.deepEqual(await busyTimes(window), []);
  assert.equal(logged.mock.callCount(), 1);
  google({ freeBusy: () => new Response("denied", { status: 403 }) });
  await assert.rejects(busyTimes(window), CalendarError);
});

test("the event invites both experts and the client to a 30-minute Google Meet call", async () => {
  const calls = google({ event: () => Response.json({ id: "event-1", hangoutLink: "https://meet.google.com/abc" }) });
  assert.deepEqual(await createCallEvent(event), { eventId: "event-1", meetLink: "https://meet.google.com/abc" });
  const { href, body } = calls.at(-1);
  assert.match(href, /calendars\/primary\/events\?conferenceDataVersion=1&sendUpdates=all$/);
  assert.deepEqual(body.attendees.map((guest) => guest.email), [BHARAT, YASHVARDHAN, "client@example.com"]);
  assert.equal(body.end.dateTime, "2026-12-28T05:45:00.000Z");
  assert.equal(body.conferenceData.createRequest.conferenceSolutionKey.type, "hangoutsMeet");
});

test("an event whose Meet link is still being made counts as booked, one without an id does not", async () => {
  google({ event: () => Response.json({ id: "event-2", conferenceData: { createRequest: { status: { statusCode: "pending" } } } }) });
  assert.deepEqual(await createCallEvent(event), { eventId: "event-2", meetLink: null });
  google({ event: () => Response.json({}) });
  await assert.rejects(createCallEvent(event), CalendarError);
});
