const CALL_ZONE = "Asia/Kolkata";
const ZONE_OFFSET_MS = 330 * 60_000;
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const DAY_START_MINUTES = 10 * 60;
const DAY_END_MINUTES = 18 * 60;
const CALL_MINUTES = 30;
const BREAK_MINUTES = 15;
const NOTICE_MS = 12 * 60 * MINUTE_MS;
const WINDOW_DAYS = 28;

export type Interval = { start: Date; end: Date };

export function bookingWindow(now: Date): Interval {
  return { start: now, end: new Date(now.getTime() + (WINDOW_DAYS + 1) * DAY_MS) };
}

export const endOf = (start: Date) => new Date(start.getTime() + CALL_MINUTES * MINUTE_MS);
export const dayKey = (start: Date) => new Date(start.getTime() + ZONE_OFFSET_MS).toISOString().slice(0, 10);

function clear(start: Date, busy: readonly Interval[]) {
  const from = start.getTime() - BREAK_MINUTES * MINUTE_MS;
  const to = endOf(start).getTime() + BREAK_MINUTES * MINUTE_MS;
  return busy.every((block) => block.end.getTime() <= from || block.start.getTime() >= to);
}

export function bookableStarts(now: Date, busy: readonly Interval[]): Date[] {
  const today = Date.parse(dayKey(now));
  const starts: Date[] = [];
  for (let offset = 0; offset <= WINDOW_DAYS; offset++) {
    const day = today + offset * DAY_MS;
    const weekday = new Date(day).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    for (let minute = DAY_START_MINUTES; minute + CALL_MINUTES <= DAY_END_MINUTES; minute += CALL_MINUTES + BREAK_MINUTES) {
      const start = new Date(day + minute * MINUTE_MS - ZONE_OFFSET_MS);
      if (start.getTime() - now.getTime() >= NOTICE_MS && clear(start, busy)) starts.push(start);
    }
  }
  return starts;
}

const dayLabel = new Intl.DateTimeFormat("en-IN", { timeZone: CALL_ZONE, weekday: "short", day: "numeric", month: "short" });
const timeLabel = new Intl.DateTimeFormat("en-IN", { timeZone: CALL_ZONE, hour: "numeric", minute: "2-digit", hour12: true });

export const timeOf = (at: Date) => timeLabel.format(at);
export const callLabel = (start: Date) => `${dayLabel.format(start)}, ${timeOf(start)} to ${timeOf(endOf(start))} IST`;

export function upcomingCall(data: Record<string, unknown> | undefined, now: Date) {
  if (typeof data?.callStart !== "string") return null;
  const start = new Date(data.callStart);
  if (!(endOf(start).getTime() > now.getTime())) return null;
  return { start, meetLink: typeof data.meetLink === "string" ? data.meetLink : null };
}
