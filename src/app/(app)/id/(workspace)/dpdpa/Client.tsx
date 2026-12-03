import Link from "next/link";
import { Suspense } from "react";
import { Disclaimer, runResult, scanHref, when } from "@/components/app/dpdpa";
import { Flash, Page } from "@/components/app/Page";
import { StatusDot, card, h2, row } from "@/components/app/parts";
import { Refresh } from "@/components/app/Refresh";
import { isTeam } from "@/lib/access";
import type { DpdpaViewer } from "@/lib/dpdpa/access";
import { isRunning, listRuns, syncRuns, type Run } from "@/lib/dpdpa/runs";
import type { DpdpaSearch } from "./page";
import { kicker, muted, strong } from "./parts";
import { appPath } from "@/lib/paths";

export const ranBy = (run: Run) => (isTeam(run.startedRole) ? "PineBrook team" : run.startedBy);

/** What stands in for a list of scans while the scanner is asked for their state. */
export function ScansFallback() {
  return <span className="skeleton__card" role="status" aria-busy="true" aria-label="Loading scans" />;
}

/** The scans themselves. Kept apart so the page header shows at once while the scanner is asked about unfinished ones. */
async function ClientRuns({ viewer }: { viewer: DpdpaViewer }) {
  const runs = await syncRuns(viewer.caller, await listRuns({ kind: "scan", email: viewer.email, organisationId: viewer.organisationId, limit: 50 }));
  return (
    <>
      {runs.some(isRunning) ? <Refresh every={8000} /> : null}
      <section style={card} aria-labelledby="your-scans">
        <h2 id="your-scans" style={h2}>
          Your scans
        </h2>
        {runs.length === 0 ? (
          <p style={{ margin: 0, ...row, ...muted }}>No scans yet.</p>
        ) : (
          runs.map((run) => {
            const result = runResult(run);
            return (
              <div key={run.jobId} data-run={run.jobId} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
                <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ ...strong, fontFamily: "var(--font-mono)", fontWeight: 500, overflowWrap: "anywhere" }}>{run.site}</span>
                  <span style={muted}>
                    {when(run.createdAt)} · {ranBy(run)}
                  </span>
                </span>
                <span style={{ flex: "0 1 220px", display: "flex", flexDirection: "column", gap: 2 }}>
                  <StatusDot color={result.colour}>{result.text}</StatusDot>
                  <span style={muted}>{result.sub}</span>
                </span>
                <Link href={scanHref(run)} aria-label={`${run.scanId ? "Open report for" : "Follow the scan of"} ${run.site}, ${when(run.createdAt)}`} className="link-action">
                  {run.scanId ? "Open report" : isRunning(run) ? "Follow scan" : "Details"}
                </Link>
              </div>
            );
          })
        )}
      </section>
    </>
  );
}

/** A client's own history: every scan their organisation ran, and every scan the team ran for it. Nobody else's. */
export function ClientScans({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  return (
    <Page
      title="Website"
      accent="scans."
      lead={<span style={kicker}>{viewer.organisationName ?? "Your organisation"}</span>}
      actions={
        <>
          <Link href={appPath("/dpdpa/law")} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            What We Check
          </Link>
          <Link href={appPath("/dpdpa/new")} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            New Scan
          </Link>
        </>
      }
    >
      <Flash error={search.error} saved={search.saved} />
      <Suspense fallback={<ScansFallback />}>
        <ClientRuns viewer={viewer} />
      </Suspense>
      <Disclaimer />
    </Page>
  );
}
