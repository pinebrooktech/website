import Link from "next/link";
import { Disclaimer, StatusTag, scoreColour, when } from "@/components/dpdpa";
import { HelpRequest, RequestStatus } from "@/components/HelpRequest";
import { Denied, Flash, Page } from "@/components/Page";
import { card, h2, label, muted, row } from "@/components/parts";
import { PrintButton } from "@/components/PrintButton";
import { record } from "@/lib/audit";
import { dpdpaViewer, mayOpenScan } from "@/lib/dpdpa/access";
import { ScannerError, getLaw, getScan, getTrackers, listScans } from "@/lib/dpdpa/client";
import { runsByScan } from "@/lib/dpdpa/runs";
import {
  AREAS,
  CATEGORY,
  STATUS_NAME,
  STATUS_ORDER,
  type ControlResult,
  type EvidenceRef,
  type LawExcerpt,
  type ReportView,
  type Status,
  type ThirdParty,
  type TrackerGrid,
} from "@/lib/dpdpa/types";
import { queriesForLinks, queryFor } from "@/lib/queries";
import { scanLink } from "@/lib/queries-links";
import type { DpdpaViewer } from "@/lib/dpdpa/access";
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
      {item.kind === "screenshot" ? (
        <a href={evidenceLink(scanId, item.path)} target="_blank" rel="noopener noreferrer" className="dp-shot" aria-label="Open the screenshot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={evidenceLink(scanId, item.path)} alt="Screenshot the scanner took as evidence" loading="lazy" />
        </a>
      ) : null}
      {item.kind === "text_quote" || item.kind === "dom_excerpt" ? (
        <a href={evidenceLink(scanId, item.span?.path ?? item.path)} target="_blank" rel="noopener noreferrer" className="link-action" style={{ font: "var(--text-body-sm)" }}>
          Open the saved file
        </a>
      ) : null}
    </li>
  );
}

/** The text of each reference, folded, as the scanner's citations show it. */
function Law({ refs, law }: { refs: string[]; law: Map<string, LawExcerpt> }) {
  const found = refs.map((ref) => law.get(ref)).filter((excerpt): excerpt is LawExcerpt => Boolean(excerpt?.text));
  if (!found.length) return null;
  return (
    <div>
      <span style={label}>What the law says</span>
      {found.map((excerpt) => (
        <details key={excerpt.ref} className="dp-law">
          <summary>
            {excerpt.ref}
            {excerpt.heading ? `: ${excerpt.heading}` : ""}
          </summary>
          <p>{excerpt.text}</p>
        </details>
      ))}
    </div>
  );
}

function Control({ view, result, law }: { view: ReportView; result: ControlResult; law: Map<string, LawExcerpt> }) {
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
            <Law refs={control.references} law={law} />
            <p style={{ margin: 0, ...muted }}>
              {result.control_id} · confidence {result.confidence} · applies from {control.in_force_from}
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

type Search = { status?: string; severity?: string; area?: string; saved?: string; error?: string };

/** The scan of the same site just before this one, if this person may open it. */
async function previousScan(viewer: DpdpaViewer, view: ReportView): Promise<ReportView | null> {
  const page = await listScans(viewer.caller, { site: view.site, limit: 25 }).catch(() => null);
  const older = (page?.items ?? [])
    .filter((item) => item.site === view.site && item.scan_id !== view.report.scan_id && item.scanned_at < view.report.scanned_at)
    .sort((a, b) => b.scanned_at.localeCompare(a.scanned_at));
  for (const item of older.slice(0, 5)) if (await mayOpenScan(viewer, item.scan_id)) return getScan(viewer.caller, item.scan_id).catch(() => null);
  return null;
}

/** What changed since the previous scan: the score, and each control whose result moved. */
function Compare({ view, previous }: { view: ReportView; previous: ReportView }) {
  const before = new Map(previous.report.results.map((result) => [result.control_id, result.status]));
  const changed = view.report.results.filter((result) => before.has(result.control_id) && before.get(result.control_id) !== result.status);
  const added = view.report.results.filter((result) => !before.has(result.control_id));
  const delta = view.report.overall_score !== null && previous.report.overall_score !== null ? view.report.overall_score - previous.report.overall_score : null;
  return (
    <section style={card} aria-labelledby="compare">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "4px 16px" }}>
        <h2 id="compare" style={h2}>
          Since the last scan
        </h2>
        <Link href={`/dpdpa/scans/${encodeURIComponent(previous.report.scan_id)}`} className="link-action">
          {when(previous.report.scanned_at)}
        </Link>
      </div>
      <p style={{ margin: 0, ...muted }} data-compare-score>
        Score {previous.report.overall_score ?? "n/a"} → {view.report.overall_score ?? "n/a"}
        {delta !== null ? ` (${delta > 0 ? "+" : ""}${delta})` : ""}. {changed.length ? `${changed.length} ${changed.length === 1 ? "control changed" : "controls changed"}.` : "No control changed."}
        {added.length ? ` ${added.length} new ${added.length === 1 ? "control" : "controls"}.` : ""}
      </p>
      {changed.map((result) => (
        <div key={result.control_id} data-changed={result.control_id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", ...row }}>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", flex: "1 1 240px" }}>{view.controls[result.control_id]?.title ?? result.control_id}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <StatusTag status={before.get(result.control_id)!} /> → <StatusTag status={result.status} />
          </span>
        </div>
      ))}
    </section>
  );
}

/** Who the site sends data to, from the unscored Website security observations. */
function SiteSecurity({ view }: { view: ReportView }) {
  const observations = view.report.results.filter((result) => view.controls[result.control_id]?.category === "informational");
  if (!observations.length) return null;
  return (
    <section style={card} aria-labelledby="site-security">
      <h2 id="site-security" style={h2}>
        Website security and third parties
      </h2>
      <p style={{ margin: 0, ...muted }}>Observations about how the site is served and who it sends data to. Not scored, but they inform the safeguards and processor records the Act expects.</p>
      {observations.map((result) => {
        const domains = (Array.isArray(result.details?.third_party_domains) ? result.details.third_party_domains : []) as ThirdParty[];
        return (
          <div key={result.control_id} style={{ display: "flex", flexDirection: "column", gap: 8, ...row }}>
            <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px" }}>
              <StatusTag status={result.status} />
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{view.controls[result.control_id]?.title ?? result.control_id}</span>
            </span>
            <span style={muted}>{result.summary}</span>
            {domains.length ? (
              <div className="table-wrap">
                <table className="table table--stack">
                  <thead>
                    <tr>
                      <th>Domain</th>
                      <th>Vendor</th>
                      <th>Kind</th>
                      <th>Requests</th>
                      <th>Visits</th>
                      <th>Hosted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {domains.slice(0, 40).map((domain) => (
                      <tr key={domain.domain}>
                        <td data-label="Domain" style={{ fontFamily: "var(--font-mono)", overflowWrap: "anywhere" }}>
                          {domain.domain}
                        </td>
                        <td data-label="Vendor">{domain.vendor ?? "Unknown"}</td>
                        <td data-label="Kind">{domain.category ?? "Other"}</td>
                        <td data-label="Requests">{domain.requests}</td>
                        <td data-label="Visits">{domain.scenarios.map((scenario) => ({ S1: "Ignore", S2: "Accept", S3: "Reject" })[scenario]).join(", ")}</td>
                        <td data-label="Hosted">{domain.hosting_region_inferred ?? "Not known"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Search> }) {
  const { id } = await params;
  const search = await searchParams;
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
  const allRefs = Object.values(view.controls).flatMap((control) => control.references);
  const [run, law, previous, help] = await Promise.all([
    runsByScan([id]).then((runs) => runs.get(id)),
    getLaw(viewer.caller, allRefs).catch(() => new Map<string, LawExcerpt>()),
    previousScan(viewer, view),
    viewer.tier === "team" ? queriesForLinks([scanLink(id)]).then((found) => found.get(scanLink(id)) ?? null) : queryFor(scanLink(id), viewer.email),
  ]);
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
  const filter = {
    status: STATUS_ORDER.includes(search.status as Status) ? (search.status as Status) : null,
    severity: search.severity === "high" || search.severity === "medium" || search.severity === "low" ? search.severity : null,
    area: search.area ?? null,
  };
  const shown = (result: ControlResult) =>
    (!filter.status || result.status === filter.status) &&
    (!filter.severity || view.controls[result.control_id]?.severity === filter.severity) &&
    (!filter.area || (view.controls[result.control_id]?.category ?? "other") === filter.area);
  const allAreas = [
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
  const areas = allAreas.map((area) => ({ ...area, rows: area.rows.filter(shown) })).filter((area) => area.rows.length);
  const showing = areas.reduce((sum, area) => sum + area.rows.length, 0);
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
          <a href={`/api/dpdpa/scans/${encodeURIComponent(id)}/pdf`} className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Customer Report (PDF)
          </a>
          <PrintButton />
          <Link href={scanAgain} className="pb-btn pb-btn--primary pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Scan Again
          </Link>
        </>
      }
    >
      <Flash saved={search.saved} error={search.error} />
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

      {viewer.tier === "team" ? (
        help?.requestedAt ? (
          <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="help-scan" className="no-print">
            <h2 id="help-scan" style={h2}>
              Help requested by {help.name || help.email}
            </h2>
            <RequestStatus query={help} />
            <Link href={`/queries?${new URLSearchParams({ q: help.ref })}`} className="link-action">
              Answer it in Queries
            </Link>
          </section>
        ) : null
      ) : (
        <HelpRequest
          kind="scan"
          id={id}
          query={help}
          title="Want PineBrook to fix these?"
          lead="Send this report to the team in one click, with every control that needs action. The team replies here."
          button="Ask PineBrook to Help"
        />
      )}

      {previous ? <Compare view={view} previous={previous} /> : null}

      <section style={{ ...card, gap: 8 }} aria-labelledby="checks">
        <h2 id="checks" style={h2}>
          All {report.results.length} controls
        </h2>
        <p style={{ margin: 0, ...muted }}>
          Open a control for why it matters, how to fix it, the law behind it, and the evidence. <Link href="/dpdpa/law">What we check</Link>
        </p>
        <form method="get" className="inline-form no-print" aria-label="Filter controls">
          <select name="status" defaultValue={filter.status ?? ""} className="input" aria-label="Result">
            <option value="">Every result</option>
            {STATUS_ORDER.map((status) => (
              <option key={status} value={status}>
                {STATUS_NAME[status]} ({counts[status] ?? 0})
              </option>
            ))}
          </select>
          <select name="severity" defaultValue={filter.severity ?? ""} className="input" aria-label="Severity">
            <option value="">Every severity</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select name="area" defaultValue={filter.area ?? ""} className="input" aria-label="Area">
            <option value="">Every area</option>
            {allAreas.map((area) => (
              <option key={area.category} value={area.category}>
                {area.name}
              </option>
            ))}
          </select>
          <button type="submit" className="pb-btn pb-btn--outline pb-btn--md">
            Filter
          </button>
          {filter.status || filter.severity || filter.area ? (
            <Link href={`/dpdpa/scans/${encodeURIComponent(id)}#checks`}>Clear</Link>
          ) : null}
        </form>
        {filter.status || filter.severity || filter.area ? (
          <p style={{ margin: 0, ...muted }} data-showing>
            Showing {showing} of {report.results.length} controls.
          </p>
        ) : null}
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
                <Control key={result.control_id} view={view} result={result} law={law} />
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

      <SiteSecurity view={view} />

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
