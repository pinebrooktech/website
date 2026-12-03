import Link from "next/link";
import { Suspense } from "react";
import { Disclaimer } from "@/components/app/dpdpa";
import { HelpAction, HelpRequest, RequestStatus } from "@/components/app/HelpRequest";
import { Denied, Flash, Page } from "@/components/app/Page";
import { card, h2, muted, row } from "@/components/app/parts";
import { PrintButton } from "@/components/app/PrintButton";
import { record } from "@/lib/audit";
import { dpdpaViewer, mayOpenScan, owns, type DpdpaViewer } from "@/lib/dpdpa/access";
import { ScannerError, getLaw, getScan, getTrackers, listScans } from "@/lib/dpdpa/client";
import { bandNote, changeSince, countsOf, daysLeft, domainsOf, entriesOf, foundOnSite, scoreHistory, type Entry } from "@/lib/dpdpa/report";
import { runsByScan } from "@/lib/dpdpa/runs";
import { GuestReport } from "../../Guest";
import { type LawExcerpt, type ReportView, type ScanSummary, type ThirdParty, type TrackerGrid } from "@/lib/dpdpa/types";
import { queriesForLinks, queryFor } from "@/lib/queries";
import { scanLink } from "@/lib/queries-links";
import { actorOf, pageAccess } from "@/lib/session";
import { About, ActionPlan, ChangeSince, FoundOnSite, Scorecard, Summary, evidenceLink, Icon } from "./Report";
import { appPath } from "@/lib/paths";

export const metadata = { title: "DPDPA report" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";

/** Earlier scans of the same site that this person may open, newest first. */
async function earlierScans(viewer: DpdpaViewer, view: ReportView): Promise<ScanSummary[]> {
  const page = await listScans(viewer.caller, { site: view.site, limit: 25 }).catch(() => null);
  const earlier = (page?.items ?? [])
    .filter((item) => item.site === view.site && item.scan_id !== view.report.scan_id && item.scanned_at < view.report.scanned_at)
    .sort((a, b) => b.scanned_at.localeCompare(a.scanned_at));
  if (viewer.tier === "team") return earlier;
  const runs = await runsByScan(earlier.map((item) => item.scan_id));
  return earlier.filter((item) => owns(viewer, runs.get(item.scan_id)));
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

/** Who the site sends data to, from the unscored Website security observations. */
function SiteSecurity({ view }: { view: ReportView }) {
  const observations = view.report.results.filter((result) => view.controls[result.control_id]?.category === "informational");
  const withDomains = observations.map((result) => ({
    result,
    domains: (Array.isArray(result.details?.third_party_domains) ? result.details.third_party_domains : []) as ThirdParty[],
  }));
  if (!withDomains.some((entry) => entry.domains.length)) return null;
  return (
    <>
      {withDomains
        .filter((entry) => entry.domains.length)
        .map(({ result, domains }) => (
          <div key={result.control_id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{view.controls[result.control_id]?.title ?? result.control_id}</span>
            <span style={muted}>{result.summary}</span>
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
          </div>
        ))}
    </>
  );
}

/** Trackers per visit, third parties and the screenshots of each visit. Screen only: the printed report stops at the plan. */
function Detail({ view, trackers }: { view: ReportView; trackers: TrackerGrid | null }) {
  const { report } = view;
  const shots = view.scenarios.filter((scenario) => scenario.screenshots.length);
  return (
    <section style={card} aria-labelledby="detail" className="no-print">
      <h2 id="detail" style={h2}>
        Trackers, third parties and screenshots
      </h2>
      {trackers ? <Trackers grid={trackers} /> : null}
      <SiteSecurity view={view} />
      {shots.map((scenario) => (
        <div key={scenario.scenario} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", ...row }}>
          <span style={{ font: "var(--text-body-sm)", color: "var(--ink)" }}>
            {scenario.scenario === "S1" ? "Ignoring the banner" : scenario.scenario === "S2" ? "Accepting it" : "Rejecting it"}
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
      {report.capture_problems?.length ? <p style={{ margin: 0, ...muted }}>Capture problems: {report.capture_problems.join("; ")}</p> : null}
      <p style={{ margin: 0, ...muted }}>
        Scanner {report.tool_version} · scan {report.scan_id}
      </p>
    </section>
  );
}

/** What moved since the previous scan of the site. It needs a second report from the scanner, so it streams in after the rest. */
async function Change({ viewer, view, entries }: { viewer: DpdpaViewer; view: ReportView; entries: Entry[] }) {
  const earlier = await earlierScans(viewer, view);
  const previous = earlier[0] ? await getScan(viewer.caller, earlier[0].scan_id).catch(() => null) : null;
  if (!previous) return null;
  const change = changeSince(view, entries, previous);
  const history = scoreHistory(earlier, { at: view.report.scanned_at, score: view.report.overall_score });
  return <ChangeSince change={change} history={history} scanHref={appPath(`/dpdpa/scans/${encodeURIComponent(previous.report.scan_id)}`)} />;
}

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [{ id }, search] = await Promise.all([params, searchParams]);
  const path = appPath(`/dpdpa/scans/${id}`);
  const { user, allowed } = await pageAccess("dpdpa.scan", path);
  if (!allowed) return <Denied title="DPDPA" accent="report." />;
  const viewer = dpdpaViewer(user!);

  // A client opens reports from their own organisation's history only, and gets the same answer as for a missing one otherwise.
  if (!(await mayOpenScan(viewer, id))) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission: "dpdpa.scan" });
    return <Page title="DPDPA" accent="report." lead="There is no report with that id." />;
  }

  // A guest gets the partial report, built from the stored result alone: the full report is never fetched for them.
  if (viewer.tier === "guest") {
    const own = (await runsByScan([id])).get(id);
    await record(actorOf(user), "dpdpa.report_viewed", id, { site: own?.site, tier: "guest" });
    return own ? <GuestReport viewer={viewer} run={own} scanId={id} search={search} /> : <Page title="DPDPA" accent="report." lead="There is no report with that id." />;
  }

  // The report, its trackers, who ran it and the help request do not depend on one another, so they go out together.
  const loaded = await Promise.all([
    Promise.all([getScan(viewer.caller, id), getTrackers(viewer.caller, id).catch(() => null)]),
    runsByScan([id]).then((runs) => runs.get(id)),
    viewer.tier === "team" ? queriesForLinks([scanLink(id)]).then((found) => found.get(scanLink(id)) ?? null) : queryFor(scanLink(id), viewer.email),
  ]).catch((failure) => {
    if (!(failure instanceof ScannerError)) throw failure;
    return failure;
  });
  if (loaded instanceof ScannerError) {
    return <Page title="DPDPA" accent="report." lead={loaded.status === 404 ? "There is no report with that id." : loaded.message} />;
  }
  const [[view, trackers], run, help] = loaded;
  const allRefs = Object.values(view.controls).flatMap((control) => control.references);
  const law = await getLaw(viewer.caller, allRefs).catch(() => new Map<string, LawExcerpt>());
  await record(actorOf(user), "dpdpa.report_viewed", id, { site: view.site, tier: viewer.tier });

  const { report } = view;
  const entries = entriesOf(view);
  const domains = domainsOf(view, entries);
  const counts = countsOf(entries);
  const declared =
    report.children_data === "yes"
      ? "Declared: collects children's data"
      : report.children_data === "no"
        ? "Declared: doesn't collect children's data"
        : report.children_data === "unsure"
          ? "Declared: not sure whether it collects children's data"
          : null;
  const scanAgain = appPath(`/dpdpa/new?${new URLSearchParams({ url: report.url, ...(run?.organisationId && viewer.tier === "team" ? { organisation: run.organisationId } : {}) })}`);
  const stamp = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(report.scanned_at));
  const zone = new Intl.DateTimeFormat("en-IN", { timeZone: ZONE, timeZoneName: "short" }).formatToParts(new Date(report.scanned_at)).find((part) => part.type === "timeZoneName")?.value;

  return (
    <Page
      title={view.site}
      lead={
        <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px 12px", font: "400 14px/22px var(--font-sans)", color: "var(--text-muted)" }}>
          <span>
            Scanned {stamp}
            {zone ? ` ${zone}` : ""} from {report.scan_location === "IN" ? "India" : report.scan_location}
          </span>
          <a href={report.url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, overflowWrap: "anywhere" }}>
            {view.site}
            <Icon name="out" size={14} />
          </a>
          {declared ? <span>· {declared}</span> : null}
          {viewer.tier === "team" && run ? (
            <span className="no-print">
              · Run by {run.startedBy}
              {run.organisationName ? ` for ${run.organisationName}` : ""}
            </span>
          ) : null}
        </span>
      }
      actions={
        <>
          <Link href={appPath("/dpdpa")} className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            {viewer.tier === "team" ? "All Scans" : "Your Scans"}
          </Link>
          <a href={`/api/dpdpa/scans/${encodeURIComponent(id)}/report`} className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Download JSON
          </a>
          <a href={`/api/dpdpa/scans/${encodeURIComponent(id)}/pdf`} className="pb-btn pb-btn--outline pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Gap Report (PDF)
          </a>
          <PrintButton />
          {viewer.tier === "team" ? null : <HelpAction id={id} query={help} />}
          <Link href={scanAgain} className="pb-btn pb-btn--primary pb-btn--md no-print" style={{ textDecoration: "none" }}>
            Scan Again
          </Link>
        </>
      }
    >
      <Flash saved={search.saved} error={search.error} />
      <div className="rp">
        <Summary domains={domains} counts={counts} score={report.overall_score} band={view.band} lead={bandNote(view.band, report.overall_score)} days={daysLeft(ZONE)} />
        {view.coverage_warning ? <p className="notice notice--ok">{view.coverage_warning}</p> : null}
        <Scorecard domains={domains} />
        <FoundOnSite found={foundOnSite(view, trackers)} />
        <Suspense fallback={null}>
          <Change viewer={viewer} view={view} entries={entries} />
        </Suspense>
        <ActionPlan entries={entries} view={view} law={law} />

        {viewer.tier === "team" ? (
          help?.requestedAt ? (
            <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="help-scan" className="no-print">
              <h2 id="help-scan" style={h2}>
                Help requested by {help.name || help.email}
              </h2>
              <RequestStatus query={help} />
              <Link href={appPath(`/queries?${new URLSearchParams({ q: help.ref })}`)} className="link-action">
                Answer it in Queries
              </Link>
            </section>
          ) : null
        ) : (
          <HelpRequest id={id} query={help} />
        )}

        <Detail view={view} trackers={trackers} />
        <About view={view} declared={declared} />
        <Disclaimer />
      </div>
    </Page>
  );
}
