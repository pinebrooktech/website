"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { dpdpaViewer, mayOpenScan } from "@/lib/dpdpa/access";
import { ScannerError, getScan } from "@/lib/dpdpa/client";
import { bookableSlots, bookingWindow, callEvent, dayOf, timeOf } from "@/lib/expert-slots";
import { busyTimes, calendarConfigured, createCallEvent } from "@/lib/google-calendar";
import { queryFor, requestHelp } from "@/lib/queries";
import { scanLink } from "@/lib/queries-links";
import { actorOf, requirePermission, Refusal } from "@/lib/session";
import { appPath } from "@/lib/paths";

const back = (path: string, query: Record<string, string>): never => redirect(`${path}?${new URLSearchParams(query)}`);

async function customer(path: string) {
  try {
    return await requirePermission("dpdpa.scan", "Only customers on the Full plan can book a call.");
  } catch (error) {
    if (error instanceof Refusal) back(path, { error: error.message });
    throw error;
  }
}

export async function bookExpertCall(form: FormData) {
  const id = String(form.get("id") ?? "");
  const path = appPath(`/dpdpa/scans/${encodeURIComponent(id)}`);
  const expertPath = `${path}/expert`;
  const user = await customer(path);
  const viewer = dpdpaViewer(user);
  if (viewer.tier !== "client" || !(await mayOpenScan(viewer, id))) return back(path, { error: "There is no report with that id." });
  if (!calendarConfigured) return back(expertPath, { error: "Booking is not available right now. Email it@pinebrooktechnologies.com." });
  const existing = await queryFor(scanLink(id), user.email);
  if (existing?.requestedAt) return back(path, { error: "You have already booked a call about this report." });

  let view;
  try {
    view = await getScan(viewer.caller, id);
  } catch (error) {
    if (error instanceof ScannerError) return back(expertPath, { error: error.message });
    throw error;
  }

  const now = new Date();
  let busy;
  try {
    busy = await busyTimes(bookingWindow(now));
  } catch (error) {
    console.error("Expert call free times not checked", error);
    return back(expertPath, { error: "Free times could not be checked. Try again in a minute." });
  }
  const chosen = String(form.get("slot") ?? "");
  const slot = bookableSlots(now, busy).find((candidate) => candidate.start.toISOString() === chosen);
  if (!slot) return back(expertPath, { error: "That time is no longer free. Pick another." });

  const gaps = view.report.results.filter((result) => result.status === "GAP").length;
  let booked;
  try {
    booked = await createCallEvent(
      callEvent({
        start: slot.start,
        end: slot.end,
        summary: `PineBrook expert call: ${view.site}`,
        description: `DPDPA readiness call about ${view.site}. Score ${view.report.overall_score ?? "n/a"} / 100, ${gaps} ${gaps === 1 ? "control" : "controls"} need action.`,
        clientEmail: user.email,
        requestId: randomUUID(),
      }),
    );
  } catch (error) {
    console.error("Expert call not booked", error);
    return back(expertPath, { error: "The call could not be booked. Try again in a minute, or email it@pinebrooktechnologies.com." });
  }

  const { created } = await requestHelp({
    source: "report",
    link: scanLink(id),
    topic: `Expert call: ${view.site}`,
    message: `Call booked for ${dayOf(slot)}, ${timeOf(slot)}. Video link: ${booked.meetLink}`,
    name: user.name,
    email: user.email,
    organisation: user.organisationName ?? "",
    data: {
      website: view.report.url,
      score: view.report.overall_score,
      band: view.band,
      scan: id,
      callStart: slot.start.toISOString(),
      meetLink: booked.meetLink,
      calendarEventId: booked.eventId,
    },
    submittedBy: user.email,
    submittedRole: user.role,
  });
  await record(actorOf(user), "dpdpa.call_booked", id, { site: view.site, created, callStart: slot.start.toISOString(), event: booked.eventId });
  revalidatePath(appPath("/queries"));
  return back(path, { saved: `Call booked for ${dayOf(slot)}, ${timeOf(slot)}. The invitation with a video link is in your email.` });
}
