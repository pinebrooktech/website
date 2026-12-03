import { dayKey } from "./engine";
import type { Incident, MonitorConfig, MonitorData, Status } from "./types";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const DAY = 86_400_000;

const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, ...options });
const clock = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const shortDate = format({ day: "numeric", month: "short" });
const fullStamp = format({
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZoneName: "short",
});
const localDay = format({ year: "numeric", month: "2-digit", day: "2-digit" });

const isToday = (t: number) => localDay.format(t) === localDay.format(Date.now());

/** "11:20" today, "17 Oct" before that. */
export const when = (t: number) => (isToday(t) ? clock.format(t) : shortDate.format(t));
export const startedLabel = (t: number) => (isToday(t) ? `Today ${clock.format(t)}` : `${shortDate.format(t)}, ${clock.format(t)}`);
/** startedLabel for the middle of a sentence: "since today 10:52". */
export const inSentence = (label: string) => label.replace(/^Today/, "today");
export const stamp = (t: number) => fullStamp.format(t).replace(",", "");
export const dateOnly = (t: number) => shortDate.format(t);

export type Tone = "ok" | "warn" | "bad" | "off";

export function stateOf(config: MonitorConfig, data: MonitorData, publicWording = false): { text: string; tone: Tone } {
  if (config.paused) return { text: "Paused", tone: "off" };
  const labels: Record<Status, { text: string; tone: Tone }> = {
    up: { text: publicWording ? "Operational" : "Up", tone: "ok" },
    degraded: { text: "Degraded", tone: "warn" },
    down: { text: "Down", tone: "bad" },
    pending: { text: "Pending", tone: "off" },
  };
  return labels[data.status];
}

export type Bar = { height: string; color: string; label: string };

export function bars(data: MonitorData, days = 30): Bar[] {
  const today = Date.now();
  return Array.from({ length: days }, (_, index) => {
    const t = today - (days - 1 - index) * DAY;
    const totals = data.days[dayKey(t)];
    const date = new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    if (!totals || totals.n === 0) return { height: "100%", color: "var(--rule)", label: `${date}: no data` };
    const uptime = (totals.n - totals.down) / totals.n;
    if (uptime < 0.99) return { height: "35%", color: "var(--danger)", label: `${date}: ${percent(uptime)}` };
    if (totals.down > 0 || totals.slow > 0)
      return { height: "65%", color: "var(--text-muted)", label: `${date}: ${percent(uptime)}, some slow or failed checks` };
    return { height: "100%", color: "var(--primary)", label: `${date}: 100%` };
  });
}

export function percent(ratio: number) {
  if (ratio >= 1) return "100.00%";
  return `${(Math.floor(ratio * 10000) / 100).toFixed(2)}%`;
}

export function uptimeRatio(list: MonitorData[], days = 30): number | null {
  const from = dayKey(Date.now() - (days - 1) * DAY);
  let n = 0;
  let down = 0;
  for (const data of list) {
    for (const [key, totals] of Object.entries(data.days)) {
      if (key < from) continue;
      n += totals.n;
      down += totals.down;
    }
  }
  return n ? (n - down) / n : null;
}

export function medianResponse(list: MonitorData[], windowMs = DAY): number | null {
  const since = Date.now() - windowMs;
  const values = list
    .flatMap((data) => data.recent.filter(([t, , code]) => t >= since && code !== 0).map(([, ms]) => ms))
    .sort((a, b) => a - b);
  if (!values.length) return null;
  const middle = Math.floor(values.length / 2);
  return values.length % 2 ? values[middle] : Math.round((values[middle - 1] + values[middle]) / 2);
}

export const ms = (value: number | null | undefined) => (value == null ? "n/a" : `${value.toLocaleString("en")} ms`);

export function timeline(incident: Incident) {
  return incident.events.toSorted((a, b) => b.t - a.t).map((event) => ({ ...event, when: when(event.t) }));
}

export function incidentTitle(incident: Incident) {
  return `${incident.name} ${incident.severity === "down" ? "is down" : "is slow"}`;
}

export function resolvedSummary(incident: Incident) {
  const minutes = Math.max(1, Math.round(((incident.resolvedAt ?? Date.now()) - incident.startedAt) / 60000));
  const took = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
  return `${incident.severity === "down" ? "Unavailable" : "Slow"}. Resolved in ${took}.`;
}
