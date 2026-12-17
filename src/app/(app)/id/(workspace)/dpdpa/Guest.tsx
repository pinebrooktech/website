import { Button, Card } from "@/components/ui";
import Link from "next/link";
import { Suspense } from "react";
import { Disclaimer, runResult, scanHref, scoreColour, scoreTone, when } from "@/components/app/dpdpa";
import { FullAccess, FullAccessAction } from "@/components/app/FullAccess";
import { Flash, Page } from "@/components/app/Page";
import { StatusDot, h2, muted, row, type Tone } from "@/components/app/parts";
import { HelpRequest } from "@/components/app/HelpRequest";
import { Refresh } from "@/components/app/Refresh";
import { GUEST_FREE_SCANS, type DpdpaViewer } from "@/lib/dpdpa/access";
import { getGapReport } from "@/lib/dpdpa/client";
import { isRunning, listRuns, scansUsed, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { queryFor } from "@/lib/queries";
import { ACCESS_LINK, scanLink } from "@/lib/queries-links";
import { askForHelp } from "./actions";
import type { DpdpaSearch } from "./page";
import { ScansFallback } from "./Client";
import { kicker, strong } from "./parts";
import { bandLabel } from "@/lib/dpdpa/band";
import { appPath } from "@/lib/paths";

export function Pips({ used, total = GUEST_FREE_SCANS }: { used: number; total?: number }) {
  const left = Math.max(0, total - used);
  return (
    <span className="pips" role="img" aria-label={`${left} of ${total} free scans left`}>
      {Array.from({ length: total }, (_, index) => (
        <i key={index} data-used={index < used || undefined} />
      ))}
    </span>
  );
}

async function GuestRuns({ viewer }: { viewer: DpdpaViewer }) {
  const runs = await listRuns({ kind: "scan", email: viewer.email, limit: 20 }).then((list) => syncRuns(viewer.caller, list));
  return (
    <>
      {runs.some(isRunning) ? <Refresh every={8000} /> : null}
      {runs.length ? (
        <Card as="section" className="stack" aria-labelledby="your-scans">
          <h2 id="your-scans" style={h2}>
            Your scans
          </h2>
          {runs.map((run) => {
            const result = runResult(run);
            return (
              <div key={run.jobId} data-run={run.jobId} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
                <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ ...strong, fontFamily: "var(--font-mono)", fontWeight: 400, overflowWrap: "anywhere" }}>{run.site}</span>
                  <span style={muted}>{when(run.createdAt)}</span>
                </span>
                <span style={{ flex: "0 1 200px" }}>
                  {run.score !== null ? <StatusDot tone={scoreTone(run.score)}>{run.score} / 100</StatusDot> : <StatusDot tone={result.tone}>{result.text}</StatusDot>}
                </span>
                <Link href={scanHref(run)} className="link-action">
                  {run.scanId ? "Open" : isRunning(run) ? "Follow scan" : "Details"}
                </Link>
              </div>
            );
          })}
        </Card>
      ) : null}
    </>
  );
}

export async function GuestScans({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  const [used, help] = await Promise.all([scansUsed(viewer.email), queryFor(ACCESS_LINK, viewer.email)]);
  const left = Math.max(0, GUEST_FREE_SCANS - used);
  return (
    <Page
      title="Free"
      accent="scans."
      lead={
        <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
          <Pips used={used} />
          <span style={kicker}>{left} of {GUEST_FREE_SCANS} left</span>
        </span>
      }
      actions={
        <>
          <FullAccessAction query={help} from={appPath("/dpdpa")} />
          {left > 0 ? (
            <Button href={appPath("/dpdpa/new")}>
              New Scan
            </Button>
          ) : null}
        </>
      }
    >
      <Flash error={search.error} saved={search.saved} />
      <Suspense fallback={<ScansFallback />}>
        <GuestRuns viewer={viewer} />
      </Suspense>
      <FullAccess query={help} from={appPath("/dpdpa")} title={left === 0 ? "Free scans used. Get full access" : "Get full access"} action={false} />
      <Disclaimer />
    </Page>
  );
}

function Ring({ score }: { score: number | null }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const value = score ?? 0;
  return (
    <span className="guest-ring" role="img" aria-label={score === null ? "No score" : `Score ${score} out of 100`}>
      <svg viewBox="0 0 100 100" width="148" height="148">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--rule)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={scoreColour(score)}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="guest-ring__num">
        <strong>{score ?? "n/a"}</strong>
        {score === null ? null : <small>/ 100</small>}
      </span>
    </span>
  );
}

const SEVERITY: Record<string, { name: string; tone: Tone }> = {
  high: { name: "High priority", tone: "bad" },
  medium: { name: "Medium priority", tone: "warn" },
  low: { name: "Low priority", tone: "neutral" },
};

export async function GuestReport({ viewer, run, scanId, search }: { viewer: DpdpaViewer; run: Run; scanId: string; search: DpdpaSearch }) {
  const [, gap, help] = await Promise.all([syncRuns(viewer.caller, [run]), getGapReport(viewer.caller, scanId), queryFor(scanLink(scanId), viewer.email)]);
  const met = gap.counts.PASS ?? 0;
  return (
    <Page
      title={run.site}
      lead={<span style={kicker}>Gap report · {when(run.createdAt)}</span>}
      actions={
        <>
          <a href={`/api/dpdpa/scans/${encodeURIComponent(scanId)}/pdf?report=gap`} className="ui-btn ui-btn--secondary ui-btn--md no-print">
            Gap Report (PDF)
          </a>
          {help?.requestedAt ? null : (
            <form action={askForHelp}>
              <input type="hidden" name="id" value={scanId} />
              <Button type="submit">Connect with Us</Button>
            </form>
          )}
        </>
      }
    >
      <Flash saved={search.saved} error={search.error} />
      <Card as="section" className="stack" aria-labelledby="guest-score" data-guest-report={scanId}>
        <h2 id="guest-score" className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          Result
        </h2>
        <div className="guest-result">
          <Ring score={gap.overall_score} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <strong style={{ font: "var(--text-h3)", color: scoreColour(gap.overall_score) }}>{gap.assessed ? bandLabel(gap.band, gap.overall_score) : "Could not be assessed"}</strong>
            <span style={muted}>{gap.gap_total ? `${gap.gap_total} ${gap.gap_total === 1 ? "requirement needs" : "requirements need"} action` : "No requirement needs action"}</span>
            <span style={muted}>
              {met} met{gap.to_confirm ? ` · ${gap.to_confirm} to confirm` : ""}
            </span>
          </div>
        </div>
      </Card>
      {gap.top_gaps.length ? (
        <Card as="section" className="stack" aria-labelledby="guest-gaps">
          <h2 id="guest-gaps" style={h2}>
            Fix these first
          </h2>
          {gap.top_gaps.map((item) => {
            const severity = SEVERITY[item.severity];
            return (
              <div key={item.control_id} data-gap={item.control_id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
                <span style={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={strong}>{item.title}</span>
                  <span style={muted}>
                    {item.recommendation ? "Recommendation" : item.references.join(", ")}
                  </span>
                </span>
                <span style={{ flex: "0 0 170px" }}>
                  <StatusDot tone={severity.tone}>{severity.name}</StatusDot>
                </span>
              </div>
            );
          })}
          {gap.more_gaps ? <p style={{ margin: 0, ...muted }}>{gap.more_gaps} more {gap.more_gaps === 1 ? "gap is" : "gaps are"} not shown here.</p> : null}
        </Card>
      ) : null}
      <HelpRequest id={scanId} query={help} />
      <Disclaimer />
    </Page>
  );
}
