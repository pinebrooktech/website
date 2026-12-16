import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { Disclaimer, Strip, runResult, scanHref, scoreColour, when } from "@/components/app/dpdpa";
import { Flash, Page } from "@/components/app/Page";
import { StatusDot, cardHead, h2, label, row } from "@/components/app/parts";
import { Refresh } from "@/components/app/Refresh";
import type { DpdpaViewer } from "@/lib/dpdpa/access";
import { ScannerError, dpdpaConfigured, listScans } from "@/lib/dpdpa/client";
import { isRunning, listRuns, monthCounts, runsByScan, syncRuns, type Run } from "@/lib/dpdpa/runs";
import type { ScanSummary } from "@/lib/dpdpa/types";
import { listOrganisations } from "@/lib/iam";
import { ROLE_NAME } from "@/lib/access";
import type { DpdpaSearch } from "./page";
import { muted, strong } from "./parts";
import { bandLabel } from "@/lib/dpdpa/band";
import { appPath } from "@/lib/paths";

const RESULTS: [string, string][] = [
  ["", "Any result"],
  ["action", "Action required"],
  ["running", "Running"],
];

function Stat({ title, value, note, href }: { title: string; value: number; note: string; href: string }) {
  return (
    <Card as={Link} href={href} interactive className="stack" style={{ flex: "1 1 200px", gap: 4, textDecoration: "none" }}>
      <span style={label}>{title}</span>
      <span style={{ font: "var(--text-stat)", color: "var(--ink)" }}>{value}</span>
      <span style={muted}>{note}</span>
    </Card>
  );
}

async function archiveOf(viewer: DpdpaViewer, site: string, cursor: string | undefined, synced: Promise<unknown>) {
  let archive: ScanSummary[] = [];
  let next: string | null = null;
  let problem: string | null = null;
  if (dpdpaConfigured) {
    try {
      const page = await listScans(viewer.caller, { site: site || undefined, cursor, limit: 25 });
      archive = page.items;
      next = page.next_cursor;
    } catch (failure) {
      if (!(failure instanceof ScannerError)) throw failure;
      problem = `${failure.message}${failure.hint ? ` ${failure.hint}` : ""}`;
    }
  } else {
    problem = "The scanner is not connected. Set DPDP_API_URL and DPDP_API_AUTH_SECRET.";
  }
  await synced;
  const known = await runsByScan(archive.map((scan) => scan.scan_id));
  return { archive, next, problem, known };
}

type Entry = { key: string; at: number; run: Run | null; scan: ScanSummary | null };

function entriesOf(all: Run[], archive: ScanSummary[], known: Map<string, Run>, result: string): Entry[] {
  const scans = new Map(archive.map((scan) => [scan.scan_id, scan]));
  const matched = new Set<string>();
  const runs = all.map((run): Entry => {
    const scan = run.scanId ? (scans.get(run.scanId) ?? null) : null;
    if (scan) matched.add(scan.scan_id);
    return { key: `run:${run.jobId}`, at: run.createdAt.getTime(), run, scan };
  });
  const reports = archive
    .filter((scan) => !matched.has(scan.scan_id))
    .map((scan): Entry => ({ key: `scan:${scan.scan_id}`, at: Date.parse(scan.scanned_at), run: known.get(scan.scan_id) ?? null, scan }));
  const gapsOf = ({ run, scan }: Entry) => (scan ? (scan.status_counts.GAP ?? 0) : (run?.counts?.GAP ?? 0));
  return [...runs, ...reports]
    .filter((entry) => (result === "action" ? gapsOf(entry) > 0 : result === "running" ? entry.run !== null && isRunning(entry.run) : true))
    .sort((a, b) => b.at - a.at);
}

function Field({ title, children }: { title: string; children: ReactNode }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <span style={label}>{title}</span>
      <span>{children}</span>
    </span>
  );
}

function ScanEntry({ entry }: { entry: Entry }) {
  const { run, scan } = entry;
  const outcome = run ? runResult(run) : null;
  const gaps = scan ? (scan.status_counts.GAP ?? 0) : (run?.counts?.GAP ?? null);
  return (
    <Link
      href={run ? scanHref(run) : appPath(`/dpdpa/scans/${encodeURIComponent(entry.key.slice("scan:".length))}`)}
      data-scan={scan?.scan_id}
      data-run={run?.jobId}
      style={{ display: "flex", flexDirection: "column", gap: 12, textDecoration: "none", color: "inherit", ...row }}
    >
      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px", minWidth: 0 }}>
        <span style={{ ...strong, overflowWrap: "anywhere" }}>{scan?.site ?? run?.site}</span>
        {scan ? <Strip strip={scan.strip} /> : null}
      </span>
      <span style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "12px 20px" }}>
        {scan ? (
          <>
            <Field title="Band">{bandLabel(scan.band, scan.overall_score)}</Field>
            <Field title="Score">
              <span style={{ font: "700 16px/22px var(--font-display)", color: scoreColour(scan.overall_score) }}>
                {scan.overall_score === null ? "n/a" : `${scan.overall_score}/100`}
              </span>
            </Field>
          </>
        ) : outcome ? (
          <Field title="Result">
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <StatusDot tone={outcome.tone}>{outcome.text}</StatusDot>
              <span style={muted}>{outcome.sub}</span>
            </span>
          </Field>
        ) : null}
        {gaps !== null ? <Field title="Action required">{gaps}</Field> : null}
        <Field title="When">{when(new Date(entry.at))}</Field>
        {scan ? <Field title="Checked">{`${scan.coverage[0]} of ${scan.coverage[1]}`}</Field> : null}
        <span style={{ gridColumn: "1 / -1", minWidth: 0 }}>
          <Field title="Run by">
            {run ? (
              <span
                style={{
                  display: "grid",
                  gridTemplateColumns: run.organisationName ? "minmax(0, 1fr) minmax(0, 1fr)" : "minmax(0, 1fr)",
                  gap: "4px 20px",
                  alignItems: "start",
                }}
              >
                <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <span style={{ overflowWrap: "anywhere" }}>{run.startedBy}</span>
                  <Badge style={{ alignSelf: "flex-start" }}>{ROLE_NAME[run.startedRole] ?? run.startedRole}</Badge>
                </span>
                {run.organisationName ? <span style={{ overflowWrap: "anywhere" }}>{run.organisationName}</span> : null}
              </span>
            ) : (
              "Started outside Accounts"
            )}
          </Field>
        </span>
      </span>
    </Link>
  );
}

export async function TeamScans({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  const site = (search.site ?? "").trim().toLowerCase();
  const organisation = search.organisation ?? "";
  const result = search.result ?? "";
  const [counts, organisations, all] = await Promise.all([
    monthCounts(),
    listOrganisations(),
    listRuns({ organisation: organisation || undefined, site: site || undefined, kind: "scan", limit: 100 }),
  ]);
  const synced = syncRuns(viewer.caller, all);
  synced.catch(() => {});
  const { archive, next, problem, known } = await archiveOf(viewer, site, search.cursor, synced);
  const entries = entriesOf(all, archive, known, result);
  const month = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(new Date());

  return (
    <Page
      title="Website"
      accent="scans."
      actions={
        <>
        <Button href={appPath("/dpdpa/law")} variant="secondary">
          What We Check
        </Button>
          <Button href={appPath("/dpdpa/new")}>
            New Scan
          </Button>
        </>
      }
    >
      <Flash error={search.error ?? problem ?? undefined} saved={search.saved} />

      <section style={{ display: "flex", flexWrap: "wrap", gap: 16 }} aria-label={`DPDPA scans in ${month}`}>
        <Stat title={`Scans, ${month}`} value={counts.scans} note={`${counts.running} running now`} href={appPath("/dpdpa?result=running")} />
        <Stat title="Client scans" value={counts.client} note={`Run by clients in ${month}`} href={appPath("/dpdpa")} />
        <Stat title="Team scans" value={counts.team} note={`Run by the team in ${month}`} href={appPath("/dpdpa")} />
      </section>

      <form method="get" action={appPath("/dpdpa")} className="inline-form" role="search" aria-label="Filter scans">
        <Select name="organisation" defaultValue={organisation} aria-label="Organisation"  style={{ flex: "0 1 228px" }}>
          <option value="">All organisations</option>
          {organisations.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name}
            </option>
          ))}
          <option value="none">No organisation</option>
        </Select>
        <Select name="result" defaultValue={result} aria-label="Result"  style={{ flex: "0 1 228px" }}>
          {RESULTS.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </Select>
        <Input name="site" defaultValue={site} placeholder="Website" aria-label="Website"  style={{ flex: "1 1 240px" }} />
        <Button type="submit" variant="secondary">
          Filter
        </Button>
        {organisation || result || site ? <Link href={appPath("/dpdpa")}>Clear</Link> : null}
      </form>

      {entries.some((entry) => entry.run && isRunning(entry.run)) ? <Refresh every={8000} /> : null}
      <Card as="section" className="stack" aria-labelledby="archive">
        <div style={cardHead}>
          <h2 id="archive" style={h2}>
            Every report in the scanner
          </h2>
          <span style={muted}>Includes scans started outside Accounts.</span>
        </div>
        {entries.length === 0 && !problem ? (
          <p style={{ margin: 0, ...muted }}>{organisation || result || site ? "No scans started in Accounts match." : "No reports yet."}</p>
        ) : null}
        {entries.map((entry) => (
          <ScanEntry key={entry.key} entry={entry} />
        ))}
        {next ? (
          <Link href={appPath(`/dpdpa?${new URLSearchParams({ ...(site ? { site } : {}), cursor: next })}`)} className="link-action">
            Older reports
          </Link>
        ) : null}
      </Card>

      <Disclaimer />
    </Page>
  );
}
