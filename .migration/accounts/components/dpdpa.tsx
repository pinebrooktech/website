import type { CSSProperties } from "react";
import { STATUS_NAME, type Status } from "@/lib/dpdpa/types";

const STATUS_COLOUR: Record<Status, string> = {
  PASS: "var(--status-ok)",
  GAP: "var(--danger)",
  UNCLEAR: "var(--status-warn)",
  NOT_ASSESSABLE: "var(--text-muted)",
  INFO: "var(--text-muted)",
};

export function StatusTag({ status }: { status: Status }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "500 13px/20px var(--font-sans)", color: "var(--ink)", whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "var(--radius-full)", background: STATUS_COLOUR[status] }} />
      {STATUS_NAME[status]}
    </span>
  );
}

/** One mark per control, in catalogue order: the scanner's "control strip". */
export function Strip({ strip }: { strip: [string, Status][] }) {
  return (
    <span role="img" aria-label={strip.map(([id, status]) => `${id} ${STATUS_NAME[status]}`).join(", ")} style={{ display: "inline-flex", flexWrap: "wrap", gap: 2 }}>
      {strip.map(([id, status]) => (
        <span key={id} title={`${id}: ${STATUS_NAME[status]}`} style={{ width: 8, height: 16, borderRadius: 2, background: STATUS_COLOUR[status] }} />
      ))}
    </span>
  );
}

export function scoreColour(score: number | null) {
  if (score === null) return "var(--text-muted)";
  return score > 75 ? "var(--status-ok)" : score > 40 ? "var(--status-warn)" : "var(--danger)";
}

export function Bar({ value, label }: { value: number | null; label: string }) {
  const style: CSSProperties = { flex: "1 1 160px", minWidth: 0, height: 8, borderRadius: "var(--radius-full)", background: "var(--surface-alt)", overflow: "hidden" };
  return (
    <span role="img" aria-label={label} style={style}>
      <span style={{ display: "block", height: "100%", width: `${value ?? 0}%`, background: scoreColour(value) }} />
    </span>
  );
}

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
export const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
