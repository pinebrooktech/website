export const EXPERT_EMAIL = "yashvardhan.singh@pinebrooktechnologies.com";
export const CALL_ZONE = "Asia/Kolkata";

const ZONE_OFFSET_MINUTES = 330;
const CALL_MINUTES = 30;
const DAY_START_MINUTES = 10 * 60;
const DAY_END_MINUTES = 17 * 60;
const WORKING_DAYS = 10;
const WINDOW_DAYS = 16;
const DAY_MS = 24 * 60 * 60_000;
const NOTICE_MS = DAY_MS;

export type Interval = { start: Date; end: Date };

export function bookingWindow(now: Date): Interval {
  return { start: now, end: new Date(now.getTime() + WINDOW_DAYS * DAY_MS) };
}

const overlaps = (slot: Interval, busy: readonly Interval[]) => busy.some((block) => slot.start < block.end && block.start < slot.end);

export function bookableSlots(now: Date, busy: readonly Interval[]): Interval[] {
  const local = new Date(now.getTime() + ZONE_OFFSET_MINUTES * 60_000);
  const today = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const slots: Interval[] = [];
  let counted = 0;
  for (let offset = 1; counted < WORKING_DAYS; offset++) {
    const midnight = today + offset * DAY_MS;
    const weekday = new Date(midnight).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    counted++;
    for (let minute = DAY_START_MINUTES; minute + CALL_MINUTES <= DAY_END_MINUTES; minute += CALL_MINUTES) {
      const start = new Date(midnight + (minute - ZONE_OFFSET_MINUTES) * 60_000);
      const slot = { start, end: new Date(start.getTime() + CALL_MINUTES * 60_000) };
      if (start.getTime() - now.getTime() >= NOTICE_MS && !overlaps(slot, busy)) slots.push(slot);
    }
  }
  return slots;
}

const dayLabel = new Intl.DateTimeFormat("en-IN", { timeZone: CALL_ZONE, weekday: "short", day: "numeric", month: "short" });
const timeLabel = new Intl.DateTimeFormat("en-IN", { timeZone: CALL_ZONE, hour: "numeric", minute: "2-digit" });

export const dayOf = (slot: Interval) => dayLabel.format(slot.start);
export const timeOf = (slot: Interval) => `${timeLabel.format(slot.start)} IST`;

export function callEvent(input: { start: Date; end: Date; summary: string; description: string; clientEmail: string; requestId: string }) {
  return {
    summary: input.summary,
    description: input.description,
    start: { dateTime: input.start.toISOString(), timeZone: CALL_ZONE },
    end: { dateTime: input.end.toISOString(), timeZone: CALL_ZONE },
    attendees: [{ email: EXPERT_EMAIL }, { email: input.clientEmail }],
    conferenceData: { createRequest: { requestId: input.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } } },
  };
}
