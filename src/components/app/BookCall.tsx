"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { askForHelp } from "@/app/(app)/id/(workspace)/dpdpa/actions";
import { bookExpertCall, type BookingResult } from "@/app/(app)/id/(workspace)/dpdpa/scans/[id]/expert/actions";
import { Button, Dialog } from "@/components/ui";
import { callLabel, dayKey, timeOf } from "@/lib/expert-slots";

type Booked = Extract<BookingResult, { booked: unknown }>["booked"];
type View = { kind: "loading" } | { kind: "unavailable" } | { kind: "ready"; days: Map<string, string[]> } | { kind: "booked"; call: Booked };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MS = 86_400_000;
const LOST = "The booking could not be confirmed. Check your email for an invitation before you try again.";

const inUtc = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options });
  return (key: string) => format.format(new Date(key));
};
const monthName = inUtc({ month: "long", year: "numeric" });
const fullDay = inUtc({ weekday: "long", day: "numeric", month: "long" });

function datesOf(month: string) {
  const first = Date.parse(`${month}-01`);
  const next = new Date(first);
  next.setUTCMonth(next.getUTCMonth() + 1);
  const count = Math.round((next.getTime() - first) / DAY_MS);
  return {
    lead: (new Date(first).getUTCDay() + 6) % 7,
    dates: Array.from({ length: count }, (_, index) => new Date(first + index * DAY_MS).toISOString().slice(0, 10)),
  };
}

function Calendar({ days, month, day, onMonth, onDay }: { days: Map<string, string[]>; month: string; day: string; onMonth: (month: string) => void; onDay: (day: string) => void }) {
  const months = [...new Set([...days.keys()].map((key) => key.slice(0, 7)))];
  const at = months.indexOf(month);
  const { lead, dates } = datesOf(month);
  return (
    <section className="booking__calendar" aria-label="Pick a date">
      <div className="booking__month">
        <button type="button" className="booking__step" aria-label="Previous month" disabled={at <= 0} onClick={() => onMonth(months[at - 1])}>
          <span aria-hidden="true">&lsaquo;</span>
        </button>
        <h3 aria-live="polite">{monthName(`${month}-01`)}</h3>
        <button type="button" className="booking__step" aria-label="Next month" disabled={at >= months.length - 1} onClick={() => onMonth(months[at + 1])}>
          <span aria-hidden="true">&rsaquo;</span>
        </button>
      </div>
      <div className="booking__grid">
        {WEEKDAYS.map((name) => (
          <span key={name} className="booking__weekday" aria-hidden="true">
            {name}
          </span>
        ))}
        {dates.map((key, index) => (
          <button
            key={key}
            type="button"
            className="booking__day"
            style={index === 0 ? { gridColumnStart: lead + 1 } : undefined}
            aria-label={fullDay(key)}
            aria-pressed={key === day}
            disabled={!days.has(key)}
            onClick={() => onDay(key)}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </section>
  );
}

export function BookCall({ id, site, email }: { id: string; site: string; email: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>({ kind: "loading" });
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function choose(start: string) {
    setSlot(start);
    setError("");
  }

  async function load() {
    setView({ kind: "loading" });
    setSlot("");
    try {
      const response = await fetch(`/api/dpdpa/scans/${encodeURIComponent(id)}/slots`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { slots } = (await response.json()) as { slots: string[] };
      const days = new Map<string, string[]>();
      for (const start of slots) {
        const key = dayKey(new Date(start));
        days.set(key, [...(days.get(key) ?? []), start]);
      }
      const [first = ""] = days.keys();
      const kept = days.has(day) ? day : first;
      setDay(kept);
      setMonth(kept.slice(0, 7));
      setView(first ? { kind: "ready", days } : { kind: "unavailable" });
    } catch {
      setView({ kind: "unavailable" });
    }
  }

  function show() {
    setOpen(true);
    setError("");
    void load();
  }

  function close() {
    if (sending) return;
    setOpen(false);
    if (view.kind === "booked") router.refresh();
  }

  async function confirm() {
    setSending(true);
    setError("");
    try {
      const result = await bookExpertCall(id, slot);
      if ("booked" in result) {
        setView({ kind: "booked", call: result.booked });
      } else {
        setError(result.error);
        await load();
      }
    } catch {
      setError(LOST);
    } finally {
      setSending(false);
    }
  }

  const written = (
    <form
      action={async (form) => {
        setOpen(false);
        await askForHelp(form);
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant={view.kind === "unavailable" ? "primary" : "ghost"} disabled={sending}>
        Send a written request
      </Button>
    </form>
  );

  return (
    <>
      <Button onClick={show}>Connect with expert</Button>
      <Dialog
        open={open}
        onClose={close}
        title="DPDPA Enquiries"
        className="booking"
        description={view.kind === "booked" ? undefined : `30-minute Google Meet call with a PineBrook expert about ${site}. Times are in IST.`}
      >
        {error ? (
          <p role="alert" className="notice notice--bad">
            {error}
          </p>
        ) : null}
        {view.kind === "loading" ? (
          <p role="status" className="booking__wait">
            Loading free times
          </p>
        ) : null}
        {view.kind === "unavailable" ? (
          <div className="booking__wait">
            <p>No times can be booked right now. Send a written request and the team will arrange a call with you.</p>
            {written}
          </div>
        ) : null}
        {view.kind === "ready" ? (
          <>
            <div className="booking__pick">
              <Calendar
                days={view.days}
                month={month}
                day={day}
                onMonth={setMonth}
                onDay={(next) => {
                  setDay(next);
                  setSlot("");
                }}
              />
              <fieldset className="booking__times" disabled={sending}>
                <legend>{fullDay(day)}</legend>
                <div className="seg">
                  {view.days.get(day)?.map((start) => (
                    <label key={start}>
                      <input type="radio" name="slot" value={start} checked={start === slot} onChange={() => choose(start)} />
                      <span>{timeOf(new Date(start))}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            <p className="booking__summary" aria-live="polite">
              {slot ? (
                <>
                  <strong>{callLabel(new Date(slot))}</strong>
                  <span>The invitation goes to {email}.</span>
                </>
              ) : (
                "Pick a time to continue."
              )}
            </p>
            <div className="ui-dialog__actions booking__actions">
              {written}
              <Button onClick={confirm} disabled={!slot || sending} aria-busy={sending}>
                {sending ? "Booking" : "Confirm booking"}
              </Button>
            </div>
          </>
        ) : null}
        {view.kind === "booked" ? (
          <div role="status" className="booking__done">
            <p>Your call is booked for</p>
            <strong>{callLabel(new Date(view.call.start))}</strong>
            <p>
              Google Calendar has sent the invitation to {email}.{view.call.meetLink ? "" : " The Google Meet link is in it."}
            </p>
            <div className="ui-dialog__actions">
              {view.call.meetLink ? (
                <Button href={view.call.meetLink} target="_blank" rel="noopener noreferrer" variant="secondary">
                  Open Google Meet link
                </Button>
              ) : null}
              <Button onClick={close}>Done</Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
