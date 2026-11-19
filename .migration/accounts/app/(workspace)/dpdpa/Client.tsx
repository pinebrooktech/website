import Link from "next/link";
import { Disclaimer, runResult, when } from "@/components/dpdpa";
import { Flash, Page } from "@/components/Page";
import { StatusDot, card, h2, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { CLIENT_DAILY_LIMIT, type DpdpaViewer } from "@/lib/dpdpa/access";
import { isRunning, listRuns, syncRuns, type Run } from "@/lib/dpdpa/runs";
import type { DpdpaSearch } from "./page";
import { Covers, Notes, kicker, muted, strong } from "./parts";

export function runLink(run: Run) {
  return run.scanId ? `/dpdpa/scans/${encodeURIComponent(run.scanId)}` : `/dpdpa/jobs/${encodeURIComponent(run.jobId)}`;
}

export const ranBy = (run: Run) => (run.startedRole === "employee" || run.startedRole === "admin" ? "PineBrook team" : run.startedBy);

/** A client's own history: every scan their organisation ran, and every scan the team ran for it. Nobody else's. */
export async function ClientScans({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  const runs = await syncRuns(viewer.caller, await listRuns({ kind: "scan", email: viewer.email, organisationId: viewer.organisationId, limit: 50 }));
  const today = runs.filter((run) => run.startedRole === "client" && run.createdAt.toDateString() === new Date().toDateString() && run.status !== "failed").length;
  const organisation = viewer.organisationName ?? "Your organisation";

  return (
    <Page
      title="DPDP"
      accent="readiness."
      lead={
        <>
          <span style={{ ...kicker, display: "block" }}>{organisation}</span>
          Scan your websites against 25 controls from the DPDP Act, 2023 and Rules, 2025. Every scan and report your organisation has stays here, for as long as you have access.
        </>
      }
      actions={
        <>
        <Link href="/dpdpa/law" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
          What We Check
        </Link>
          <Link href="/dpdpa/new" className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            New Scan
          </Link>
        </>
      }
    >
      {runs.some(isRunning) ? <Refresh every={8000} /> : null}
      <Flash error={search.error} saved={search.saved} />
      <div className="dp-cols">
        <div className="dp-main">
          <section style={card} aria-labelledby="your-scans">
            <h2 id="your-scans" style={h2}>
              Your scans
            </h2>
            {runs.length === 0 ? (
              <p style={{ margin: 0, ...row, ...muted }}>No scans yet. Start one with New Scan; the report opens here when it finishes.</p>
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
                    <Link href={runLink(run)} aria-label={`${run.scanId ? "Open report for" : "Follow the scan of"} ${run.site}, ${when(run.createdAt)}`} className="link-action">
                      {run.scanId ? "Open report" : isRunning(run) ? "Follow scan" : "Details"}
                    </Link>
                  </div>
                );
              })
            )}
          </section>
        </div>
        <div className="dp-side">
          <Notes
            id="how-scans"
            title="How scans work"
            selected
            lines={[
              "One scan is one website: three visits from India, then all 25 controls.",
              `Your organisation can run ${CLIENT_DAILY_LIMIT} scans a day. ${today} run today.`,
              "Reports, and their JSON and PDF downloads, stay open for as long as you have access.",
              "Scans the PineBrook team runs for you show up here too.",
            ]}
          />
          <Covers />
        </div>
      </div>
      <Disclaimer />
    </Page>
  );
}
