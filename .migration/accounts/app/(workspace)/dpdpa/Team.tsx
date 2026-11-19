import Link from "next/link";
import { Button } from "@/components/Button";
import { Chip, Disclaimer, Strip, runResult, scoreColour, when } from "@/components/dpdpa";
import { Flash, Page } from "@/components/Page";
import { StatusDot, card, cardHead, h2, label, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import type { DpdpaViewer } from "@/lib/dpdpa/access";
import { ScannerError, dpdpaConfigured, listScans } from "@/lib/dpdpa/client";
import { isRunning, listRuns, monthCounts, runsByScan, syncRuns } from "@/lib/dpdpa/runs";
import type { ScanSummary } from "@/lib/dpdpa/types";
import { listOrganisations } from "@/lib/iam";
import { ROLE_NAME } from "@/lib/access";
import { runLink } from "./Client";
import type { DpdpaSearch } from "./page";
import { muted, strong } from "./parts";

const RESULTS: [string, string][] = [
  ["", "Any result"],
  ["action", "Action required"],
  ["running", "Running"],
  ["preview", "Guest previews"],
];

function Stat({ title, value, note, href }: { title: string; value: number; note: string; href: string }) {
  return (
    <Link href={href} style={{ ...card, flex: "1 1 200px", minWidth: 0, gap: 4, textDecoration: "none" }}>
      <span style={label}>{title}</span>
      <span style={{ font: "var(--text-stat)", color: "var(--ink)" }}>{value}</span>
      <span style={muted}>{note}</span>
    </Link>
  );
}

/** The team's view: every scan started in Accounts, who ran it and for whom, and every report the scanner holds. */
export async function TeamScans({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  const site = (search.site ?? "").trim().toLowerCase();
  const organisation = search.organisation ?? "";
  const result = search.result ?? "";
  const [counts, organisations, all] = await Promise.all([
    monthCounts(),
    listOrganisations(),
    listRuns({ organisation: organisation || undefined, site: site || undefined, kind: result === "preview" ? "preview" : undefined, limit: 100 }),
  ]);
  await syncRuns(viewer.caller, all);
  const runs = all
    .filter((run) => (result === "action" ? run.kind === "scan" && (run.counts?.GAP ?? 0) > 0 : result === "running" ? isRunning(run) : true))
    .slice(0, 50);

  let archive: ScanSummary[] = [];
  let next: string | null = null;
  let problem: string | null = null;
  if (dpdpaConfigured) {
    try {
      const page = await listScans(viewer.caller, { site: site || undefined, cursor: search.cursor, limit: 25 });
      archive = page.items;
      next = page.next_cursor;
    } catch (failure) {
      if (!(failure instanceof ScannerError)) throw failure;
      problem = `${failure.message}${failure.hint ? ` ${failure.hint}` : ""}`;
    }
  } else {
    problem = "The scanner is not connected. Set DPDP_API_URL and DPDP_API_AUTH_SECRET; until then guests get previews from their answers only.";
  }
  const known = await runsByScan(archive.map((scan) => scan.scan_id));
  const month = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(new Date());

  return (
    <Page
      title="DPDP"
      accent="readiness."
      lead="Each scan visits a site three times as a first-time visitor from India and checks it against 25 controls from the DPDP Act, 2023 and Rules, 2025. The team sees every scan and every report."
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
      <Flash error={search.error ?? problem ?? undefined} saved={search.saved} />

      <section style={{ display: "flex", flexWrap: "wrap", gap: 16 }} aria-label={`DPDPA scans in ${month}`}>
        <Stat title={`Scans, ${month}`} value={counts.scans} note={`${counts.running} running now`} href="/dpdpa?result=running" />
        <Stat title="Client scans" value={counts.client} note={`Run by clients in ${month}`} href="/dpdpa" />
        <Stat title="Team scans" value={counts.team} note={`Run by the team in ${month}`} href="/dpdpa" />
        <Stat title="Guest previews" value={counts.previews} note={`Readiness checks in ${month}`} href="/dpdpa?result=preview" />
      </section>

      <form method="get" action="/dpdpa" className="inline-form" role="search" aria-label="Filter scans">
        <select name="organisation" defaultValue={organisation} aria-label="Organisation" className="input" style={{ minHeight: 44, flex: "0 1 228px" }}>
          <option value="">All organisations</option>
          {organisations.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name}
            </option>
          ))}
          <option value="none">No organisation</option>
        </select>
        <select name="result" defaultValue={result} aria-label="Result" className="input" style={{ minHeight: 44, flex: "0 1 228px" }}>
          {RESULTS.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        <input name="site" defaultValue={site} placeholder="Website" aria-label="Website" className="input" style={{ minHeight: 44, flex: "1 1 240px" }} />
        <Button type="submit" variant="outline">
          Filter
        </Button>
        {organisation || result || site ? <Link href="/dpdpa">Clear</Link> : null}
      </form>

      <section style={card} aria-labelledby="latest">
        <h2 id="latest" style={h2}>
          Latest scans
        </h2>
        {runs.length === 0 ? (
          <p style={{ margin: 0, ...muted }}>No scans started in Accounts match.</p>
        ) : (
          <div className="table-wrap">
            <table className="table table--stack">
              <thead>
                <tr>
                  <th>Website</th>
                  <th>Organisation</th>
                  <th>Run by</th>
                  <th>When</th>
                  <th>Result</th>
                  <th>
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => {
                  const outcome = runResult(run);
                  const preview = run.kind === "preview";
                  return (
                    <tr key={run.jobId} data-run={run.jobId}>
                      <td data-label="Website" style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>
                        {run.site}
                      </td>
                      <td data-label="Organisation">{preview ? (run.organisationName ? `${run.organisationName} (as typed)` : "No organisation") : (run.organisationName ?? "No organisation")}</td>
                      <td data-label="Run by">
                        <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span style={{ overflowWrap: "anywhere" }}>{run.startedBy}</span>
                          <Chip>{ROLE_NAME[run.startedRole] ?? run.startedRole}</Chip>
                        </span>
                      </td>
                      <td data-label="When" style={{ whiteSpace: "nowrap", fontFamily: "var(--font-mono)", fontSize: 13 }}>
                        {when(run.createdAt)}
                      </td>
                      <td data-label="Result">
                        <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                          <StatusDot color={outcome.colour}>{outcome.text}</StatusDot>
                          <span style={muted}>{outcome.sub}</span>
                        </span>
                      </td>
                      <td data-label="Open">
                        {run.scanId || !preview ? (
                          <Link href={runLink(run)} aria-label={`Open ${run.site}, ${when(run.createdAt)}`}>
                            Open
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section style={card} aria-labelledby="archive">
        <div style={cardHead}>
          <h2 id="archive" style={h2}>
            Every report in the scanner
          </h2>
          <span style={muted}>Includes scans started outside Accounts.</span>
        </div>
        {archive.length === 0 && !problem ? <p style={{ margin: 0, ...muted }}>No reports yet.</p> : null}
        {archive.map((scan) => {
          const run = known.get(scan.scan_id);
          const gaps = scan.status_counts.GAP ?? 0;
          return (
            <Link
              key={scan.scan_id}
              href={`/dpdpa/scans/${encodeURIComponent(scan.scan_id)}`}
              data-scan={scan.scan_id}
              style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 24px", textDecoration: "none", color: "inherit", ...row }}
            >
              <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column" }}>
                <span style={{ ...strong, overflowWrap: "anywhere" }}>{scan.site}</span>
                <span style={muted}>
                  {when(scan.scanned_at)} · {run ? `${run.organisationName ?? "No organisation"} · ${run.startedBy}` : "Started outside Accounts"}
                </span>
              </span>
              <span style={{ width: 120, display: "flex", flexDirection: "column" }}>
                <span style={{ font: "700 20px/24px var(--font-display)", color: scoreColour(scan.overall_score) }}>
                  {scan.overall_score === null ? "n/a" : `${scan.overall_score}/100`}
                </span>
                <span style={muted}>{scan.band}</span>
              </span>
              <span style={{ width: 140, ...muted }}>
                {gaps} action required
                <br />
                {scan.coverage[0]} of {scan.coverage[1]} checked
              </span>
              <Strip strip={scan.strip} />
            </Link>
          );
        })}
        {next ? (
          <Link href={`/dpdpa?${new URLSearchParams({ ...(site ? { site } : {}), cursor: next })}`} className="link-action">
            Older reports
          </Link>
        ) : null}
      </section>

      <section style={card} aria-labelledby="who-sees">
        <h2 id="who-sees" style={h2}>
          Who sees what
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {[
            ["Employees and admins", "Scan any site for any organisation, open every report, download JSON and PDFs."],
            ["Clients", "Scan their own websites and open full reports, of their own organisation's scans only."],
            ["Guests", "Fill in the readiness form and get a preview by area. No report, no findings, no control names."],
          ].map(([who, what]) => (
            <div key={who} style={{ display: "flex", flexDirection: "column", gap: 4, ...row }}>
              <span style={strong}>{who}</span>
              <span style={muted}>{what}</span>
            </div>
          ))}
        </div>
      </section>
      <Disclaimer />
    </Page>
  );
}
