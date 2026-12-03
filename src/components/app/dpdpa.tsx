import { bandsOf, previewSummary } from "@/lib/dpdpa/readiness";
import type { AreaBand, Run } from "@/lib/dpdpa/runs";
import { STATUS_NAME, type Status } from "@/lib/dpdpa/types";
import type { Tone } from "@/components/app/parts";
import { appPath } from "@/lib/paths";

export const STATUS_COLOUR: Record<Status, string> = {
  PASS: "var(--status-ok)",
  GAP: "var(--danger)",
  UNCLEAR: "var(--status-warn)",
  NOT_ASSESSABLE: "var(--link)",
  INFO: "var(--text-muted)",
};

/** A guest preview's words for each area, from worst to best. */
export const BAND: Record<AreaBand, { name: string; colour: string; tone: Tone }> = {
  work: { name: "Needs work", colour: "var(--danger)", tone: "bad" },
  mostly: { name: "Mostly in place", colour: "var(--status-warn)", tone: "warn" },
  ask: { name: "Needs your answer", colour: "var(--link)", tone: "info" },
  ok: { name: "In place", colour: "var(--status-ok)", tone: "ok" },
  none: { name: "Not checked", colour: "var(--text-muted)", tone: "neutral" },
};

/** The one-line result of a run in a history list. */
export function runResult(run: Run): { colour: string; tone: Tone; text: string; sub: string } {
  if (run.status === "queued") return { colour: "var(--primary)", tone: "info", text: "Queued", sub: "Waiting for the scanner" };
  if (run.status === "running") return { colour: "var(--primary)", tone: "info", text: "Running", sub: "Three visits, then 25 controls" };
  if (run.status === "failed") return { colour: "var(--text-muted)", tone: "neutral", text: "Failed", sub: run.failure === "url_rejected" ? "The address was refused" : "The scan did not finish" };
  if (run.status === "cancelled") return { colour: "var(--text-muted)", tone: "neutral", text: "Cancelled", sub: "" };
  if (run.kind === "preview") {
    const work = Object.values(bandsOf(run)).filter((band) => band === "work").length;
    return { colour: work ? "var(--danger)" : "var(--status-ok)", tone: work ? "bad" : "ok", text: "Preview", sub: previewSummary(run) };
  }
  const counts = run.counts ?? {};
  const gaps = counts.GAP ?? 0;
  const met = counts.PASS ?? 0;
  const other = Object.entries(counts).reduce((sum, [status, n]) => (status === "GAP" || status === "PASS" ? sum : sum + n), 0);
  return {
    colour: gaps ? "var(--danger)" : "var(--status-ok)",
    tone: gaps ? "bad" : "ok",
    text: gaps ? `${gaps} action required` : "Nothing to fix",
    sub: `${met} met · ${other} other${run.score === null ? "" : ` · ${run.score}/100`}`,
  };
}

/** Where a run opens: its report once there is one, the progress page while it is still going. */
export const scanHref = (run: Pick<Run, "scanId" | "jobId">) =>
  run.scanId ? appPath(`/dpdpa/scans/${encodeURIComponent(run.scanId)}`) : appPath(`/dpdpa/jobs/${encodeURIComponent(run.jobId)}`);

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

/** The dot tone that goes with scoreColour. */
export const scoreTone = (score: number | null): Tone => (score === null ? "neutral" : score > 75 ? "ok" : score > 40 ? "warn" : "bad");

const ZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";
export const when = (at: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(at));

/** The fine print every DPDPA screen carries. */
export function Disclaimer({ preview = false }: { preview?: boolean }) {
  return (
    <p style={{ margin: 0, maxWidth: "60rem", font: "400 13px/20px var(--font-sans)", color: "var(--text-muted)" }}>
      {preview
        ? "A preview reflects the answers given here. It is not legal advice or a certification of compliance."
        : "This assessment reflects information publicly visible on the website at the time of the assessment. It is not legal advice or a certification of compliance. Please review the findings with your legal counsel."}
    </p>
  );
}
