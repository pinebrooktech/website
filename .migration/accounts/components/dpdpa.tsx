import type { CSSProperties } from "react";
import { bandsOf, previewSummary } from "@/lib/dpdpa/readiness";
import type { AreaBand, Run } from "@/lib/dpdpa/runs";
import { STATUS_NAME, type Status } from "@/lib/dpdpa/types";

export const STATUS_COLOUR: Record<Status, string> = {
  PASS: "var(--status-ok)",
  GAP: "var(--danger)",
  UNCLEAR: "var(--status-warn)",
  NOT_ASSESSABLE: "var(--link)",
  INFO: "var(--text-muted)",
};

/** A guest preview's words for each area, from worst to best. */
export const BAND: Record<AreaBand, { name: string; colour: string }> = {
  work: { name: "Needs work", colour: "var(--danger)" },
  mostly: { name: "Mostly in place", colour: "var(--status-warn)" },
  ask: { name: "Needs your answer", colour: "var(--link)" },
  ok: { name: "In place", colour: "var(--status-ok)" },
  none: { name: "Not checked", colour: "var(--text-muted)" },
};

/** The one-line result of a run in a history list. */
export function runResult(run: Run): { colour: string; text: string; sub: string } {
  if (run.status === "queued") return { colour: "var(--primary)", text: "Queued", sub: "Waiting for the scanner" };
  if (run.status === "running") return { colour: "var(--primary)", text: "Running", sub: "Three visits, then 25 controls" };
  if (run.status === "failed") return { colour: "var(--text-muted)", text: "Failed", sub: run.failure === "url_rejected" ? "The address was refused" : "The scan did not finish" };
  if (run.status === "cancelled") return { colour: "var(--text-muted)", text: "Cancelled", sub: "" };
  if (run.kind === "preview") {
    const work = Object.values(bandsOf(run)).filter((band) => band === "work").length;
    return { colour: work ? "var(--danger)" : "var(--status-ok)", text: "Preview only", sub: previewSummary(run) };
  }
  const counts = run.counts ?? {};
  const gaps = counts.GAP ?? 0;
  const met = counts.PASS ?? 0;
  const other = Object.entries(counts).reduce((sum, [status, n]) => (status === "GAP" || status === "PASS" ? sum : sum + n), 0);
  return {
    colour: gaps ? "var(--danger)" : "var(--status-ok)",
    text: gaps ? `${gaps} action required` : "Nothing to fix",
    sub: `${met} met · ${other} other${run.score === null ? "" : ` · ${run.score}/100`}`,
  };
}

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
export const when = (at: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(at));

/** A small label after a name: the role of whoever ran a scan. */
export function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ alignSelf: "flex-start", padding: "0 8px", borderRadius: "var(--radius-full)", background: "var(--surface-alt)", font: "500 12px/20px var(--font-sans)", color: "var(--ink)" }}>
      {children}
    </span>
  );
}

/** The fine print every DPDPA screen carries. */
export function Disclaimer({ preview = false }: { preview?: boolean }) {
  return (
    <p style={{ margin: 0, maxWidth: "60rem", font: "400 13px/20px var(--font-sans)", color: "var(--text-muted)" }}>
      {preview
        ? "A preview reflects information publicly visible on the website and the answers given here. It is not legal advice or a certification of compliance."
        : "This assessment reflects information publicly visible on the website at the time of the assessment. It is not legal advice or a certification of compliance. Please review the findings with your legal counsel."}
    </p>
  );
}
