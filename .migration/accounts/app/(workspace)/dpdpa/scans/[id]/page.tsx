import Link from "next/link";
import { Bar, StatusTag, scoreColour, when } from "@/components/dpdpa";
import { Denied, Page } from "@/components/Page";
import { card, h2, label, muted, row } from "@/components/parts";
import { PrintButton } from "@/components/PrintButton";
import { record } from "@/lib/audit";
import { dpdpaViewer } from "@/lib/dpdpa/access";
import { ScannerError, getScan, getTrackers, siteMatches } from "@/lib/dpdpa/client";
import { CATEGORY, type ControlResult, type EvidenceRef, type ReportView, type TrackerGrid } from "@/lib/dpdpa/types";
import { actorOf, pageAccess } from "@/lib/session";

export const metadata = { title: "DPDPA report" };
export const dynamic = "force-dynamic";

const ORDER = { GAP: 0, UNCLEAR: 1, PASS: 2, NOT_ASSESSABLE: 3, INFO: 4 } as const;
const SEVERITY = { high: "High", medium: "Medium", low: "Low" } as const;

function evidenceLink(scanId: string, path: string) {
  return `/api/dpdpa/scans/${encodeURIComponent(scanId)}/evidence?${new URLSearchParams({ path })}`;
}

function Evidence({ scanId, item }: { scanId: string; item: EvidenceRef }) {
  const text =
    item.kind === "absence"
      ? `Searched for ${item.searched_for?.map((term) => `“${term}”`).join(", ") || "it"}${item.scope ? ` in ${item.scope}` : ""}: no match.`
      : (item.excerpt ?? "");
  return (
    <li style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>
        {item.kind.replace("_", " ")}
        {item.t_ms !== null && item.t_ms !== undefined ? ` · ${(item.t_ms / 1000).toFixed(1)} s` : ""}
      </span>
      {text ? <span style={{ font: "var(--text-body-sm)", color: "var(--text)", overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>{text}</span> : null}
      {item.kind === "screenshot" || item.kind === "text_quote" || item.kind === "dom_excerpt" ? (
        <a href={evidenceLink(scanId, item.span?.path ?? item.path)} target="_blank" rel="noopener noreferrer" style={{ font: "var(--text-body-sm)" }}>
          Open {item.kind === "screenshot" ? "screenshot" : "saved file"}
        </a>
      ) : null}
    </li>
  );
}

function Check({ view, result, full }: { view: ReportView; result: ControlResult; full: boolean }) {
  const control = view.controls[result.control_id];
  const head = (
    <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", width: "100%" }}>
      <span style={{ width: 44, font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{result.control_id}</span>
      <span style={{ flex: "1 1 240px", minWidth: 0, font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{control?.title ?? result.control_id}</span>
      <StatusTag status={result.status} />
    </span>
  );
  if (!full) {
    return (
      <div data-control={result.control_id} style={{ display: "flex", ...row }}>
        {head}
      </div>
    );
  }
  return (
    <details data-control={result.control_id} style={row}>
      <summary style={{ cursor: "pointer", listStyle: "none" }}>{head}</summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "12px 0 4px 60px" }}>
        <p style={{ margin: 0, font: "var(--text-body-sm)", color: "var(--ink)" }}>{result.summary}</p>
        {control ? (
          <>
            <div>
              <span style={label}>Why it matters</span>
              <p style={{ margin: 0, ...muted }}>{control.why}</p>
            </div>
            <div>
              <span style={label}>How to fix it</span>
              <p style={{ margin: 0, ...muted }}>{control.fix}</p>
            </div>
            <p style={{ margin: 0, ...muted }}>
              {SEVERITY[control.severity]} severity · {control.references.join(", ")} · confidence {result.confidence}
            </p>
            {result.status === "NOT_ASSESSABLE" && control.manual_review_note ? (
              <p style={{ margin: 0, ...muted }}>Check by hand: {control.manual_review_note}</p>
            ) : null}
          </>
        ) : null}
        {result.evidence.length ? (
          <div>
            <span style={label}>Evidence</span>
            <ul style={{ margin: "4px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
              {result.evidence.slice(0, 12).map((item, index) => (
                <Evidence key={index} scanId={view.report.scan_id} item={item} />
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </details>
  );
}

function Trackers({ grid }: { grid: TrackerGrid }) {
  if (!grid.rows.length) return <p style={{ margin: 0, ...muted }}>No known trackers were seen.</p>;
  const cell = (seen: boolean, requests: number) => (seen ? `Yes (${requests})` : "No");
  return (
    <div className="table-wrap">
      <table className="table table--stack">
        <thead>
          <tr>
            <th>Tracker</th>
            <th>Before any choice</th>
            <th>After accept</th>
            <th>After reject</th>
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((tracker) => (
            <tr key={tracker.vendor}>
              <td data-label="Tracker">
                <div style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{tracker.vendor}</div>
                <div style={muted}>{tracker.category}</div>
              </td>
              <td data-label="Before any choice">{cell(tracker.cells.S1?.seen, tracker.cells.S1?.requests ?? 0)}</td>
              <td data-label="After accept">{cell(tracker.cells.S2?.seen, tracker.cells.S2?.requests ?? 0)}</td>
              <td data-label="After reject">{cell(tracker.cells.S3?.seen, tracker.cells.S3?.requests ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const path = `/dpdpa/scans/${id}`;
  const { user, allowed } = await pageAccess("dpdpa", path);
  if (!allowed) return <Denied title="DPDPA" accent="report." />;
  const viewer = await dpdpaViewer(user!);

  let view: ReportView;
  let trackers: TrackerGrid | null = null;
  try {
    view = await getScan(viewer.caller, id);
    if (viewer.full) trackers = await getTrackers(viewer.caller, id).catch(() => null);
  } catch (failure) {
    if (!(failure instanceof ScannerError)) throw failure;
    return <Page title="DPDPA" accent="report." lead={failure.status === 404 ? "There is no report with that id." : failure.message} />;
  }
  // A client sees reports of their own organisation's sites only, and the same answer as a missing one otherwise.
  if (!viewer.full && !siteMatches(view.site, viewer.domain)) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission: "dpdpa", site: view.site });
    return <Page title="DPDPA" accent="report." lead="There is no report with that id." />;
  }
  await record(actorOf(user), "dpdpa.report_viewed", id, { site: view.site, full: viewer.full });

  const { report } = view;
  const scored = view.category_order.filter((category) => category in report.category_scores);
  const results = [...report.results].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const gaps = results.filter((result) => result.status === "GAP").length;

  return (
    <Page
      className={viewer.full ? undefined : "print-blocked"}
      title={view.site}
      accent="report."
      lead={`Scanned ${when(report.scanned_at)} from ${report.scan_location}. ${report.coverage[0]} of ${report.coverage[1]} controls could be assessed.`}
      actions={
        <>
          <Link href="/dpdpa" className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            All Reports
          </Link>
          {viewer.full ? (
            <>
              <a
                href={`/api/dpdpa/scans/${encodeURIComponent(id)}/report`}
                className="pb-btn pb-btn--outline pb-btn--md no-print"
                style={{ textDecoration: "none" }}
              >
                Download JSON
              </a>
              <PrintButton />
            </>
          ) : null}
        </>
      }
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "stretch" }}>
        <section style={{ ...card, flex: "1 1 260px", minWidth: 0 }} aria-labelledby="score">
          <span id="score" style={label}>
            Readiness score
          </span>
          <span style={{ font: "700 48px/1 var(--font-display)", color: scoreColour(report.overall_score) }}>
            {report.overall_score === null ? "n/a" : report.overall_score}
            {report.overall_score === null ? null : <span style={{ fontSize: 20, color: "var(--text-muted)" }}> / 100</span>}
          </span>
          <span style={{ font: "600 16px/24px var(--font-sans)", color: "var(--ink)" }}>{view.band}</span>
          <span style={muted}>
            {gaps} {gaps === 1 ? "gap" : "gaps"} found
          </span>
          {view.coverage_warning ? <p style={{ margin: 0, ...muted }}>{view.coverage_warning}</p> : null}
        </section>
        <section style={{ ...card, flex: "999 1 420px", minWidth: 0 }} aria-labelledby="areas">
          <h2 id="areas" style={h2}>
            Areas
          </h2>
          {scored.map((category) => {
            const value = report.category_scores[category];
            return (
              <div key={category} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", ...row }}>
                <span style={{ flex: "0 1 200px", font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{CATEGORY[category] ?? category}</span>
                <Bar value={value} label={`${CATEGORY[category] ?? category}: ${value === null ? "not scored" : `${value} of 100`}`} />
                <span style={{ width: 72, textAlign: "right", font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>
                  {value === null ? "n/a" : `${value}/100`}
                </span>
              </div>
            );
          })}
        </section>
      </div>

      <section style={card} aria-labelledby="checks">
        <h2 id="checks" style={h2}>
          {viewer.full ? "Controls" : "Checks"}
        </h2>
        {viewer.full ? (
          <p style={{ margin: 0, ...muted }}>Open a control for what was found, why it matters, how to fix it, and the evidence.</p>
        ) : (
          <p style={{ margin: 0, ...muted }}>
            This summary shows which checks passed. The full report, with the evidence behind each result and how to fix every gap, comes from your
            PineBrook contact.
          </p>
        )}
        {results.map((result) => (
          <Check key={result.control_id} view={view} result={result} full={viewer.full} />
        ))}
      </section>

      {viewer.full && trackers ? (
        <section style={card} aria-labelledby="trackers">
          <h2 id="trackers" style={h2}>
            Trackers seen in each visit
          </h2>
          <Trackers grid={trackers} />
        </section>
      ) : null}

      {viewer.full ? (
        <section style={card} aria-labelledby="visits">
          <h2 id="visits" style={h2}>
            Visits and pages
          </h2>
          {view.scenarios.map((scenario) => (
            <div key={scenario.scenario} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", ...row }}>
              <span style={{ font: "var(--text-body-sm)", color: "var(--ink)" }}>
                {scenario.scenario === "S1" ? "No choice made" : scenario.scenario === "S2" ? "Accepted" : "Rejected"}
                {scenario.banner_found === false ? " · no consent banner found" : ""}
                {scenario.blocked_suspected ? " · bot protection suspected" : ""}
              </span>
              <span className="inline-form">
                {scenario.screenshots.slice(0, 3).map((shot, index) => (
                  <a key={shot} href={evidenceLink(report.scan_id, shot)} target="_blank" rel="noopener noreferrer">
                    Screenshot {index + 1}
                  </a>
                ))}
              </span>
            </div>
          ))}
          {Object.entries(view.discovered_pages).map(([kind, url]) => (
            <div key={kind} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", ...row }}>
              <span style={{ font: "var(--text-body-sm)", color: "var(--ink)", textTransform: "capitalize" }}>{kind} page</span>
              <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>{url}</span>
            </div>
          ))}
          {report.capture_problems?.length ? <p style={{ margin: 0, ...muted }}>Capture problems: {report.capture_problems.join("; ")}</p> : null}
          <p style={{ margin: 0, ...muted }}>Scanner {report.tool_version} · scan {report.scan_id}</p>
        </section>
      ) : null}
    </Page>
  );
}
