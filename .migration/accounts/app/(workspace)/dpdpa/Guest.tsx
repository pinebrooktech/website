import Link from "next/link";
import { BAND, Disclaimer, runResult, scoreColour, when } from "@/components/dpdpa";
import { FullAccess } from "@/components/FullAccess";
import { Flash, Page } from "@/components/Page";
import { StatusDot, card, h2, muted, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { GUEST_FREE_SCANS, type DpdpaViewer } from "@/lib/dpdpa/access";
import { isRunning, listRuns, scansUsed, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { AREAS } from "@/lib/dpdpa/types";
import { queryFor } from "@/lib/queries";
import { ACCESS_LINK } from "@/lib/queries-links";
import type { DpdpaSearch } from "./page";
import { kicker, strong } from "./parts";

const runLink = (run: Run) => (run.scanId ? `/dpdpa/scans/${encodeURIComponent(run.scanId)}` : `/dpdpa/jobs/${encodeURIComponent(run.jobId)}`);

/** The free allowance as pips: filled for each scan used. */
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

/** A guest's own scans, how many free ones are left, and the way to full access. */
export async function GuestScans({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  const [runs, used, help] = await Promise.all([
    listRuns({ kind: "scan", email: viewer.email, limit: 20 }).then((list) => syncRuns(viewer.caller, list)),
    scansUsed(viewer.email),
    queryFor(ACCESS_LINK, viewer.email),
  ]);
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
        left > 0 ? (
          <Link href="/dpdpa/new" className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            New Scan
          </Link>
        ) : null
      }
    >
      {runs.some(isRunning) ? <Refresh every={8000} /> : null}
      <Flash error={search.error} saved={search.saved} />
      {runs.length ? (
        <section style={card} aria-labelledby="your-scans">
          <h2 id="your-scans" style={h2}>
            Your scans
          </h2>
          {runs.map((run) => {
            const result = runResult(run);
            return (
              <div key={run.jobId} data-run={run.jobId} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
                <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ ...strong, fontFamily: "var(--font-mono)", fontWeight: 500, overflowWrap: "anywhere" }}>{run.site}</span>
                  <span style={muted}>{when(run.createdAt)}</span>
                </span>
                <span style={{ flex: "0 1 200px" }}>
                  {run.score !== null ? <StatusDot color={scoreColour(run.score)}>{run.score} / 100</StatusDot> : <StatusDot color={result.colour}>{result.text}</StatusDot>}
                </span>
                <Link href={runLink(run)} className="link-action">
                  {run.scanId ? "Open" : isRunning(run) ? "Follow scan" : "Details"}
                </Link>
              </div>
            );
          })}
        </section>
      ) : null}
      <FullAccess query={help} from="/dpdpa" title={left === 0 ? "Free scans used. Get full access" : "Get full access"} />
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

/**
 * What a guest sees of a report: the score, the band and the state of each area. Never a finding, the plan,
 * the evidence or a download. The locked block under it is a picture, not the report's data.
 */
export async function GuestReport({ viewer, run, scanId, search }: { viewer: DpdpaViewer; run: Run; scanId: string; search: DpdpaSearch }) {
  await syncRuns(viewer.caller, [run]);
  const [help, used] = await Promise.all([queryFor(ACCESS_LINK, viewer.email), scansUsed(viewer.email)]);
  const left = Math.max(0, GUEST_FREE_SCANS - used);
  const gaps = run.counts?.GAP ?? 0;
  const areas = AREAS.filter((area) => run.areas?.[area.key]);
  return (
    <Page
      title={run.site}
      lead={<span style={kicker}>Free scan · {when(run.createdAt)}</span>}
      actions={
        <>
          <Link href="/dpdpa" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            Your Scans
          </Link>
          {left > 0 ? (
            <Link href={`/dpdpa/new?${new URLSearchParams({ url: run.url })}`} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
              Scan Again
            </Link>
          ) : null}
        </>
      }
    >
      <Flash saved={search.saved} error={search.error} />
      <section style={card} aria-labelledby="guest-score" data-guest-report={scanId}>
        <h2 id="guest-score" className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          Result
        </h2>
        <div className="guest-result">
          <Ring score={run.score} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <strong style={{ font: "var(--text-h3)", color: scoreColour(run.score) }}>{run.band ?? "Not enough to score"}</strong>
            <span style={muted}>{gaps ? `${gaps} ${gaps === 1 ? "requirement needs" : "requirements need"} action` : "No requirement needs action"}</span>
          </div>
        </div>
        {areas.map((area) => {
          const band = BAND[run.areas![area.key].band];
          return (
            <div key={area.key} data-area={area.key} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
              <span style={{ flex: "1 1 200px", ...strong }}>{area.name}</span>
              <span style={{ flex: "0 0 170px" }}>
                <StatusDot color={band.colour}>{band.name}</StatusDot>
              </span>
            </div>
          );
        })}
      </section>
      <div className="locked" aria-hidden="true" data-locked>
        {["Which requirement fails, and where", "How to fix it, step by step", "Screenshots from three visits"].map((text) => (
          <div key={text} className="locked__row">
            <span className="locked__bar" />
            <span className="locked__text">{text}</span>
          </div>
        ))}
        <span className="locked__lock">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          Full report
        </span>
      </div>
      <FullAccess query={help} from={`/dpdpa/scans/${encodeURIComponent(scanId)}`} />
      <Disclaimer />
    </Page>
  );
}
