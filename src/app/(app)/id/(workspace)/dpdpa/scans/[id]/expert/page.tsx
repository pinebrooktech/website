import { redirect } from "next/navigation";
import { askForHelp } from "@/app/(app)/id/(workspace)/dpdpa/actions";
import { Button, Card } from "@/components/ui";
import { Denied, Flash, Page } from "@/components/app/Page";
import { h2, muted } from "@/components/app/parts";
import { Disclaimer } from "@/components/app/dpdpa";
import { dpdpaViewer, mayOpenScan } from "@/lib/dpdpa/access";
import { ScannerError, getScan } from "@/lib/dpdpa/client";
import { type Interval, bookableSlots, bookingWindow, dayOf, timeOf } from "@/lib/expert-slots";
import { busyTimes, calendarConfigured } from "@/lib/google-calendar";
import { queryFor } from "@/lib/queries";
import { scanLink } from "@/lib/queries-links";
import { pageAccess } from "@/lib/session";
import { appPath } from "@/lib/paths";
import { bookExpertCall } from "./actions";

export const metadata = { title: "Connect with expert" };
export const dynamic = "force-dynamic";

function byDay(slots: Interval[]) {
  const days = new Map<string, Interval[]>();
  for (const slot of slots) days.set(dayOf(slot), [...(days.get(dayOf(slot)) ?? []), slot]);
  return [...days];
}

export default async function ExpertPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const path = appPath(`/dpdpa/scans/${encodeURIComponent(id)}`);
  const { user, allowed } = await pageAccess("dpdpa.scan", path);
  if (!allowed) return <Denied title="DPDPA" accent="Report" />;
  const viewer = dpdpaViewer(user!);
  if (viewer.tier !== "client" || !(await mayOpenScan(viewer, id)) || !calendarConfigured) redirect(path);

  let view;
  try {
    view = await getScan(viewer.caller, id);
  } catch (failure) {
    if (failure instanceof ScannerError) return <Page title="Connect with" accent="Expert" lead={failure.message} />;
    throw failure;
  }
  const booked = await queryFor(scanLink(id), viewer.email);
  if (booked?.requestedAt) redirect(path);

  const now = new Date();
  let slots: Interval[] = [];
  let unavailable = false;
  try {
    slots = bookableSlots(now, await busyTimes(bookingWindow(now)));
  } catch (failure) {
    console.error("Expert call free times not loaded", failure);
    unavailable = true;
  }

  return (
    <Page
      title="Connect with"
      accent="Expert"
      lead={`A 30-minute video call with a PineBrook expert about ${view.site}. The invitation with a video link goes to ${user!.email}.`}
      actions={
        <Button href={path} variant="secondary">
          Back to report
        </Button>
      }
    >
      <Flash error={error} />
      <div className="dp-main" style={{ maxWidth: 720 }}>
        {unavailable || slots.length === 0 ? (
          <Card as="section" className="stack" aria-labelledby="expert-times">
            <h2 id="expert-times" style={h2}>
              {unavailable ? "Booking is not available right now" : "No free times in the next two weeks"}
            </h2>
            <p style={{ margin: 0, ...muted }}>Send a request below and the team will arrange a time with you.</p>
          </Card>
        ) : (
          <Card as="form" className="stack" action={bookExpertCall} aria-labelledby="expert-times" style={{ gap: 20 }}>
            <h2 id="expert-times" style={h2}>
              Pick a time
            </h2>
            <input type="hidden" name="id" value={id} />
            {byDay(slots).map(([day, daySlots]) => (
              <fieldset key={day} className="question" style={{ borderTop: 0, paddingTop: 0 }}>
                <legend>{day}</legend>
                <div className="seg">
                  {daySlots.map((slot) => (
                    <label key={slot.start.toISOString()}>
                      <input type="radio" name="slot" value={slot.start.toISOString()} required />
                      <span>{timeOf(slot)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <div>
              <Button type="submit">Book 30-minute call</Button>
            </div>
          </Card>
        )}
        <Card as="section" className="stack" aria-labelledby="ask-help">
          <h2 id="ask-help" style={h2}>
            Prefer to write?
          </h2>
          <p style={{ margin: 0, ...muted }}>Send your question about this report. The PineBrook team replies in your requests.</p>
          <form action={askForHelp}>
            <input type="hidden" name="id" value={id} />
            <Button type="submit" variant="secondary">
              Ask PineBrook to Help
            </Button>
          </form>
        </Card>
        <Disclaimer />
      </div>
    </Page>
  );
}
