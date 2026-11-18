import Link from "next/link";
import { Disclaimer, StatusTag, scoreColour, when } from "@/components/dpdpa";
import { Denied, Page } from "@/components/Page";
import { card, h2, label, muted, row } from "@/components/parts";
import { PrintButton } from "@/components/PrintButton";
import { record } from "@/lib/audit";
import { dpdpaViewer, mayOpenScan } from "@/lib/dpdpa/access";
import { ScannerError, getScan, getTrackers } from "@/lib/dpdpa/client";
import { runsByScan } from "@/lib/dpdpa/runs";
import { AREAS, CATEGORY, STATUS_ORDER, type ControlResult, type EvidenceRef, type ReportView, type Status, type TrackerGrid } from "@/lib/dpdpa/types";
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
        <a href={evidenceLink(scanId, item.span?.path ?? item.path)} target="_blank" rel="noopener noreferrer" className="link-action" style={{ font: "var(--text-body-sm)" }}>
          Open {item.kind === "screenshot" ? "screenshot" : "saved file"}
        </a>
      ) : null}
    </li>
  );
}

function Control({ view, result }: { view: ReportView; result: ControlResult }) {
  const control = view.controls[result.control_id];
  return (
    <details className="dp-control" data-control={result.control_id} style={{ padding: "12px 0", borderBottom: "1px solid var(--rule)" }}>
      <summary className="dp-control-row">
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{control?.title ?? result.control_id}</span>
          <span style={muted}>{result.summary}</span>
        </span>
        <span style={{ font: "400 12px/20px var(--font-mono)", color: "var(--text-muted)" }}>{control?.references.join(", ") ?? result.control_id}</span>
        <span style={{ font: "400 13px/20px var(--font-sans)", color: "var(--ink)" }}>{control ? SEVERITY[control.severity] : ""}</span>
        <StatusTag status={result.status} />
      </summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "12px 0 4px" }}>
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
              {result.control_id} · confidence {result.confidence}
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
  const { user, allowed } = await pageAccess("dpdpa.scan", path);
  if (!allowed) return <Denied title="DPDPA" accent="report." />;
  const viewer = dpdpaViewer(user!);

  // A client opens reports from their own organisation's history only, and gets the same answer as for a missing one otherwise.
  if (!(await mayOpenScan(viewer, id))) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission: "dpdpa.scan" });
    return <Page title="DPDPA" accent="report." lead="There is no report with that id." />;
  }

  let view: ReportView;
  let trackers: TrackerGrid | null = null;
  try {
    [view, trackers] = await Promise.all([getScan(viewer.caller, id), getTrackers(viewer.caller, id).catch(() => null)]);
  } catch (failure) {
    if (!(failure instanceof ScannerError)) throw failure;
    return <Page title="DPDPA" accent="report." lead={failure.status === 404 ? "There is no report with that id." : failure.message} />;
  }
  const run = (await runsByScan([id])).get(id);
  await record(actorOf(user), "dpdpa.report_viewed", id, { site: view.site, tier: viewer.tier });

  const { report } = view;
  const counts: Partial<Record<Status, number>> = {};
  for (const result of report.results) counts[result.status] = (counts[result.status] ?? 0) + 1;
  const severityRank = { high: 0, medium: 1, low: 2 } as const;
  const fixFirst = report.results
    .filter((result) => result.status === "GAP")
    .sort((a, b) => severityRank[view.controls[a.control_id]?.severity ?? "low"] - severityRank[view.controls[b.control_id]?.severity ?? "low"])
    .slice(0, 3);
  const byHand = report.results.filter((result) => result.status === "NOT_ASSESSABLE" || result.status === "UNCLEAR").slice(0, 4);
  const areas = [
    ...view.category_order,
    ...new Set(report.results.map((result) => view.controls[result.control_id]?.category ?? "other").filter((category) => !view.category_order.includes(category))),
  ]
    .map((category) => ({
      category,
      name: AREAS.find((area) => area.key === category)?.name ?? CATEGORY[category] ?? category,
      rows: report.results
        .filter((result) => (view.controls[result.control_id]?.category ?? "other") === category)
        .sort((a, b) => ORDER[a.status] - ORDER[b.status]),
    }))
    .filter((area) => area.rows.length);
  const pages = Object.keys(view.discovered_pages).length;
  const scanAgain = `/dpdpa/new?${new URLSearchParams({ url: report.url, ...(run?.organisationId && viewer.tier === "team" ? { organisation: run.organisationId } : {}) })}`;

  return (
    <Page
      title="Readiness"
      accent="report."
      lead={
        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>
          {view.site} · {when(report.scanned_at)}
          {run ? ` · ${run.startedBy}` : ""}
          {run?.organisationName && viewer.tier === "team" ? ` · ${run.organisationName}` : ""}
        </span>
      }
      actions={
        <>
          <Link href="/dpdpa" className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            {viewer.tier === "team" ? "All Scans" : "Your Scans"}
          </Link>
          <a href={`/api/dpdpa/scans/${encodeURIComponent(id)}/report`} className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Download JSON
          </a>
          <PrintButton />
          <Link href={scanAgain} className="pb-btn pb-btn--primary pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Scan Again
          </Link>
        </>
      }
    >
      <section style={{ display: "flex", flexWrap: "wrap", gap: 16 }} aria-label="Results">
        <div style={{ ...card, flex: "1 1 180px", minWidth: 0, gap: 4, padding: "20px 24px" }}>
          <span style={{ font: "500 13px/20px var(--font-sans)", color: "var(--ink)" }}>Readiness score</span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: scoreColour(report.overall_score) }}>
            {report.overall_score === null ? "n/a" : report.overall_score}
            {report.overall_score === null ? null : <span style={{ fontSize: 16, color: "var(--text-muted)" }}> / 100</span>}
          </span>
          <span style={muted}>{view.band}</span>
        </div>
        {STATUS_ORDER.map((status) => (
          <div key={status} data-tile={status} style={{ ...card, flex: "1 1 200px", minWidth: 0, gap: 4, padding: "20px 24px" }}>
            <StatusTag status={status} />
            <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>{counts[status] ?? 0}</span>
          </div>
        ))}
      </section>
      {view.coverage_warning ? <p className="notice notice--ok">{view.coverage_warning}</p> : null}

      <div className="dp-cols">
        <section className="dp-main" style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="fix-first">
          <h2 id="fix-first" style={h2}>
            Fix first
          </h2>
          {fixFirst.length === 0 ? <p style={{ margin: 0, ...row, ...muted }}>Nothing needs action. Keep an eye on the checks below.</p> : null}
          {fixFirst.map((result) => {
            const control = view.controls[result.control_id];
            return (
              <div key={result.control_id} style={{ display: "flex", flexDirection: "column", gap: 4, ...row }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{control?.title ?? result.control_id}</span>
                <span style={muted}>
                  {result.summary} {control?.fix}
                </span>
                <span style={{ font: "400 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>
                  {control?.references.join(", ")} · {control ? SEVERITY[control.severity] : ""}
                </span>
              </div>
            );
          })}
        </section>
        <section className="dp-side" style={card} aria-labelledby="by-hand">
          <h2 id="by-hand" style={h2}>
            Check by hand
          </h2>
          {byHand.map((result) => {
            const control = view.controls[result.control_id];
            return (
              <div key={result.control_id} style={{ display: "flex", flexDirection: "column", gap: 4, ...row }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{control?.title ?? result.control_id}</span>
                <span style={muted}>{control?.manual_review_note ?? result.summary}</span>
              </div>
            );
          })}
          <div style={{ display: "flex", flexDirection: "column", gap: 4, ...row }}>
            <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>How this scan ran</span>
            <span style={muted}>
              Three visits from {report.scan_location === "IN" ? "India" : report.scan_location}: ignoring the banner, accepting it, rejecting it.
              {pages ? ` ${pages} ${pages === 1 ? "page" : "pages"} found` : ""}
              {view.discovered_pages.policy ? `, privacy notice read at ${new URL(view.discovered_pages.policy).pathname}.` : pages ? "." : ""}
            </span>
          </div>
        </section>
      </div>

      <section style={{ ...card, gap: 8 }} aria-labelledby="checks">
        <h2 id="checks" style={h2}>
          All {report.results.length} controls
        </h2>
        <p style={{ margin: 0, ...muted }}>Open a control for why it matters, how to fix it, and the evidence.</p>
        {areas.map((area) => {
          const action = area.rows.filter((result) => result.status === "GAP").length;
          return (
            <div key={area.category} data-area={area.category} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "4px 16px", padding: "24px 0 8px", borderBottom: "1px solid var(--edge)" }}>
                <h3 style={{ margin: 0, font: "600 16px/24px var(--font-display)", color: "var(--ink)" }}>{area.name}</h3>
                <span style={muted}>
                  {area.rows.length} {area.rows.length === 1 ? "control" : "controls"}
                  {action ? ` · ${action} action required` : ""}
                  {report.category_scores[area.category] != null ? ` · ${report.category_scores[area.category]}/100` : ""}
                </span>
              </div>
              {area.rows.map((result) => (
                <Control key={result.control_id} view={view} result={result} />
              ))}
            </div>
          );
        })}
      </section>

      {trackers ? (
        <section style={card} aria-labelledby="trackers">
          <h2 id="trackers" style={h2}>
            Trackers seen in each visit
          </h2>
          <Trackers grid={trackers} />
        </section>
      ) : null}

      <section style={card} aria-labelledby="visits">
        <h2 id="visits" style={h2}>
          Visits and pages
        </h2>
        {view.scenarios.map((scenario) => (
          <div key={scenario.scenario} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", ...row }}>
            <span style={{ font: "var(--text-body-sm)", color: "var(--ink)" }}>
              {scenario.scenario === "S1" ? "Ignoring the banner" : scenario.scenario === "S2" ? "Accepting it" : "Rejecting it"}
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
        <p style={{ margin: 0, ...muted }}>
          Scanner {report.tool_version} · scan {report.scan_id}
        </p>
      </section>
      <Disclaimer />
    </Page>
  );
}
