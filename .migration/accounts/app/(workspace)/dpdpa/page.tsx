import Link from "next/link";
import { Button } from "@/components/Button";
import { StatusTag, Strip, scoreColour, when } from "@/components/dpdpa";
import { Denied, Flash, Page } from "@/components/Page";
import { card, h2, muted, row } from "@/components/parts";
import { dpdpaViewer } from "@/lib/dpdpa/access";
import { ScannerError, dpdpaConfigured, listJobs, listScans, scansEnabled, scansForDomain } from "@/lib/dpdpa/client";
import type { JobView, ScanSummary } from "@/lib/dpdpa/types";
import { pageAccess } from "@/lib/session";
import { startDpdpaScan } from "./actions";

export const metadata = { title: "DPDPA scanner" };
export const dynamic = "force-dynamic";

const JOB_STATE: Record<JobView["status"], string> = {
  queued: "Queued",
  running: "Running",
  complete: "Complete",
  failed: "Failed",
  cancelled: "Cancelled",
};

function ScanRow({ scan }: { scan: ScanSummary }) {
  const gaps = scan.status_counts.GAP ?? 0;
  return (
    <Link
      href={`/dpdpa/scans/${encodeURIComponent(scan.scan_id)}`}
      data-scan={scan.scan_id}
      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 24px", textDecoration: "none", color: "inherit", ...row }}
    >
      <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column" }}>
        <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>{scan.site}</span>
        <span style={muted}>{when(scan.scanned_at)}</span>
      </span>
      <span style={{ width: 120, display: "flex", flexDirection: "column" }}>
        <span style={{ font: "700 20px/24px var(--font-display)", color: scoreColour(scan.overall_score) }}>
          {scan.overall_score === null ? "n/a" : `${scan.overall_score}/100`}
        </span>
        <span style={muted}>{scan.band}</span>
      </span>
      <span style={{ width: 110, ...muted }}>
        {gaps} {gaps === 1 ? "gap" : "gaps"}
        <br />
        {scan.coverage[0]} of {scan.coverage[1]} checked
      </span>
      <Strip strip={scan.strip} />
    </Link>
  );
}

export default async function DpdpaPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string; cursor?: string; error?: string; saved?: string }>;
}) {
  const { user, allowed } = await pageAccess("dpdpa", "/dpdpa");
  if (!allowed) return <Denied title="DPDPA" accent="scanner." />;
  const viewer = await dpdpaViewer(user!);
  const { site = "", cursor, error, saved } = await searchParams;
  const lead = viewer.full
    ? "Website readiness for the Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025: consent, notice, grievance, rights and children's data."
    : `DPDPA readiness scans of ${viewer.organisationName ?? "your organisation"}'s websites. This is a summary; your PineBrook contact has the full report with evidence and fixes.`;

  if (!dpdpaConfigured) {
    return <Page title="DPDPA" accent="scanner." lead="The scanner is not connected yet. An admin needs to set DPDP_API_URL and DPDP_API_AUTH_SECRET." />;
  }

  let scans: ScanSummary[] = [];
  let next: string | null = null;
  let jobs: JobView[] = [];
  let canScan = false;
  let problem: string | null = null;
  try {
    if (viewer.full) {
      const [page, recent, enabled] = await Promise.all([
        listScans(viewer.caller, { site: site.trim().toLowerCase() || undefined, cursor, limit: 25 }),
        listJobs(viewer.caller, 5).catch(() => []),
        scansEnabled(),
      ]);
      scans = page.items;
      next = page.next_cursor;
      jobs = recent;
      canScan = enabled;
    } else if (viewer.domain) {
      scans = await scansForDomain(viewer.caller, viewer.domain);
    }
  } catch (failure) {
    if (!(failure instanceof ScannerError)) throw failure;
    problem = `${failure.message}${failure.hint ? ` ${failure.hint}` : ""}`;
  }

  return (
    <Page title="DPDPA" accent="scanner." lead={lead}>
      <Flash saved={saved} error={error ?? problem ?? undefined} />

      {viewer.full && canScan ? (
        <section style={card} aria-labelledby="new-scan">
          <h2 id="new-scan" style={h2}>
            Scan a website
          </h2>
          <form action={startDpdpaScan} className="form-grid">
            <label className="form-field" style={{ gridColumn: "span 2" }}>
              Website address
              <input name="url" required inputMode="url" placeholder="https://example.com" className="input" style={{ fontFamily: "var(--font-mono)" }} />
            </label>
            <label className="form-field">
              Collects children&apos;s data?
              <select name="children" defaultValue="unsure" className="input">
                <option value="unsure">Not sure</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 12, gridColumn: "1 / -1", font: "var(--text-body-sm)", color: "var(--ink)" }}>
              <input type="checkbox" name="attest" required style={{ width: 20, height: 20, accentColor: "var(--primary)" }} />
              PineBrook may assess this site: it is ours, or its owner has asked us to.
            </label>
            <div>
              <Button type="submit">Start Scan</Button>
            </div>
          </form>
          <p style={{ margin: 0, ...muted }}>A scan visits the site three times (no choice, accept, reject) and takes a few minutes.</p>
        </section>
      ) : null}

      {viewer.full && jobs.length ? (
        <section style={card} aria-labelledby="jobs">
          <h2 id="jobs" style={h2}>
            Recent scans started here
          </h2>
          {jobs.map((job) => (
            <Link
              key={job.job_id}
              href={job.scan_id ? `/dpdpa/scans/${encodeURIComponent(job.scan_id)}` : `/dpdpa/jobs/${encodeURIComponent(job.job_id)}`}
              style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", textDecoration: "none", ...row }}
            >
              <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)", overflowWrap: "anywhere" }}>{job.url}</span>
              <span style={muted}>
                {JOB_STATE[job.status]} · {when(job.created_at)}
              </span>
            </Link>
          ))}
        </section>
      ) : null}

      <section style={card} aria-labelledby="scans">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <h2 id="scans" style={h2}>
            {viewer.full ? "Reports" : "Your reports"}
          </h2>
          {viewer.full ? (
            <form method="get" action="/dpdpa" className="inline-form" role="search">
              <input name="site" defaultValue={site} placeholder="example.com" aria-label="Site" className="input" />
              <Button type="submit" variant="outline">
                Find
              </Button>
              {site ? <Link href="/dpdpa">All sites</Link> : null}
            </form>
          ) : null}
        </div>
        {!viewer.full && !viewer.domain ? (
          <p style={{ margin: 0, ...muted }}>Your organisation has no website domain on record yet, so there are no reports to show. Ask your PineBrook contact.</p>
        ) : scans.length === 0 && !problem ? (
          <p style={{ margin: 0, ...muted }}>{viewer.full ? "No reports yet." : "No scans of your websites yet."}</p>
        ) : (
          scans.map((scan) => <ScanRow key={scan.scan_id} scan={scan} />)
        )}
        {next ? (
          <Link href={`/dpdpa?${new URLSearchParams({ ...(site ? { site } : {}), cursor: next })}`} style={{ font: "var(--text-button)" }}>
            Older reports
          </Link>
        ) : null}
      </section>

      <p style={{ margin: 0, ...muted }}>
        <StatusTag status="PASS" /> &nbsp; <StatusTag status="GAP" /> &nbsp; <StatusTag status="UNCLEAR" /> &nbsp; <StatusTag status="NOT_ASSESSABLE" />
      </p>
    </Page>
  );
}
