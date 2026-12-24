"use server";

import { randomUUID } from "node:crypto";
import { record } from "@/lib/audit";
import { withBookingLock } from "@/lib/booking-lock";
import { dpdpaViewer, mayOpenScan } from "@/lib/dpdpa/access";
import { ScannerError, getScan } from "@/lib/dpdpa/client";
import { bookableStarts, bookingWindow, callLabel, upcomingCall } from "@/lib/expert-slots";
import { busyTimes, calendarConfigured, createCallEvent } from "@/lib/google-calendar";
import { queryFor, requestHelp } from "@/lib/queries";
import { scanLink } from "@/lib/queries-links";
import { actorOf, requirePermission, Refusal } from "@/lib/session";

type Booked = { start: string; meetLink: string | null };
export type BookingResult = { booked: Booked } | { error: string };

const TAKEN = "That time was just taken. Pick another.";
const FAILED = "The call could not be booked. Try again in a minute, or send a written request.";

export async function bookExpertCall(id: string, chosen: string): Promise<BookingResult> {
  let user;
  try {
    user = await requirePermission("dpdpa.scan", "Only customers on the Full plan can book a call.");
  } catch (error) {
    if (error instanceof Refusal) return { error: error.message };
    throw error;
  }
  const viewer = dpdpaViewer(user);
  if (typeof id !== "string" || viewer.tier !== "client" || !(await mayOpenScan(viewer, id))) return { error: "There is no report with that id." };
  if (!calendarConfigured) return { error: FAILED };

  let view;
  try {
    view = await getScan(viewer.caller, id);
  } catch (error) {
    if (error instanceof ScannerError) return { error: error.message };
    throw error;
  }
  const { report, site, band } = view;
  const gaps = report.results.filter((result) => result.status === "GAP").length;
  const score = report.overall_score ?? "n/a";

  let outcome;
  try {
    outcome = await withBookingLock(async () => {
      const now = new Date();
      const [busy, existing] = await Promise.all([busyTimes(bookingWindow(now)), queryFor(scanLink(id), user.email)]);
      const upcoming = upcomingCall(existing?.data, now);
      if (upcoming) return { error: `You already have a call on ${callLabel(upcoming.start)}.` };
      const start = bookableStarts(now, busy).find((candidate) => candidate.toISOString() === chosen);
      if (!start) return { error: TAKEN };
      const event = await createCallEvent({
        start,
        summary: `DPDPA Enquiries: ${site}`,
        description: `Call about the DPDPA report for ${site}. Score ${score} / 100, ${gaps} ${gaps === 1 ? "control needs" : "controls need"} action.`,
        clientEmail: user.email,
        requestId: randomUUID(),
      });
      try {
        await requestHelp({
          source: "report",
          link: scanLink(id),
          topic: `DPDPA Enquiries call: ${site}`,
          message: `Call booked for ${callLabel(start)}.${event.meetLink ? ` Google Meet: ${event.meetLink}` : ""}`,
          name: user.name,
          email: user.email,
          organisation: user.organisationName ?? "",
          data: { website: report.url, score: report.overall_score, band, scan: id, callStart: start.toISOString(), meetLink: event.meetLink, calendarEventId: event.eventId },
          submittedBy: user.email,
          submittedRole: user.role,
        });
      } catch (error) {
        console.error("Booked call not added to Queries", event.eventId, error);
      }
      return { start, event };
    });
  } catch (error) {
    console.error("Expert call not booked", error);
    return { error: FAILED };
  }
  if (!outcome) return { error: "Someone else is booking right now. Try again in a few seconds." };
  if ("error" in outcome) return { error: outcome.error! };

  const { start, event } = outcome;
  await record(actorOf(user), "dpdpa.call_booked", id, { site, callStart: start.toISOString(), event: event.eventId });
  return { booked: { start: start.toISOString(), meetLink: event.meetLink } };
}
