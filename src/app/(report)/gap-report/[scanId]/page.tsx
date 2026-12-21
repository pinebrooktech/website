import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { bandLabel } from "@/lib/dpdpa/band";
import { getGapReport } from "@/lib/dpdpa/client";
import { PRIORITY, longCitation } from "@/lib/dpdpa/copy";
import { BAND_SCALE, BRAND, NO_SCORE, bandTone, checkCopy, reportId } from "@/lib/dpdpa/report-copy";
import type { GapItem, ShownStatus } from "@/lib/dpdpa/types";
import "@/components/gap-report/gap-report.css";

export const metadata: Metadata = { title: "Gap report", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const CALLER = { email: "customer-report", admin: false };
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const BAND_EDGES = [40.5, 75.5];
const LEGEND: { status: ShownStatus; label: string }[] = [
  { status: "PASS", label: "Compliant" },
  { status: "GAP", label: "Not compliant" },
  { status: "UNCLEAR", label: "Not evident" },
  { status: "NOT_ASSESSABLE", label: "To be discussed" },
];

const hostOf = (url: string, fallback: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "") || fallback;
  } catch {
    return fallback;
  }
};

const longDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));

function tick(at: number) {
  const angle = ((at / 100) * 360 - 90) * (Math.PI / 180);
  const point = (r: number) => [(60 + r * Math.cos(angle)).toFixed(2), (60 + r * Math.sin(angle)).toFixed(2)];
  const [x1, y1] = point(RADIUS - 9);
  const [x2, y2] = point(RADIUS + 9);
  return { x1, y1, x2, y2 };
}

function chip(gap: GapItem) {
  if (gap.recommendation) return { tone: "info", label: "Recommended" };
  return { tone: gap.severity === "high" ? "gap" : "plain", label: PRIORITY[gap.severity] };
}

export default async function GapReportPage({ params }: { params: Promise<{ scanId: string }> }) {
  const { scanId } = await params;
  const view = await getGapReport(CALLER, scanId).catch(() => notFound());
  const score = view.assessed ? view.overall_score : null;
  const band = score === null ? null : bandLabel(view.band, score);
  const tone = band ? bandTone(band) : "neutral";
  const offset = CIRCUMFERENCE * (1 - (score ?? 0) / 100);
  const date = longDate(view.scanned_at);
  const counts = LEGEND.map((item) => ({ ...item, count: view.counts[item.status] ?? 0 }));
  const described = counts.filter((item) => item.count > 0).map((item) => `${item.count} ${item.label}`).join(", ");

  return (
    <div className="gr-page">
      <main id="main" className="gr">
        <header className="gr-cover">
          <div className="gr-brand">
            <span className="gr-brand__name">{BRAND.company}</span>
            <span className="gr-brand__tag">{BRAND.tagline}</span>
          </div>
          <h1>DPDPA Compliance Gap Report</h1>
          <dl className="gr-facts">
            <div>
              <dt>Prepared for:</dt>
              <dd>{hostOf(view.url, view.site)}</dd>
            </div>
            <div>
              <dt>Prepared by:</dt>
              <dd>{BRAND.company}</dd>
            </div>
            <div>
              <dt>Assessment date:</dt>
              <dd>{date}</dd>
            </div>
            <div>
              <dt>Report ID:</dt>
              <dd>{reportId(scanId)}</dd>
            </div>
          </dl>
        </header>

        <section className="gr-card" aria-labelledby="gr-score">
          <div className="gr-score">
            <svg viewBox="0 0 120 120" className="gr-ring" role="img" aria-label={score === null ? "No score" : `Score ${score} out of 100: ${band}`}>
              <circle className="gr-ring__track" cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="12" />
              {score === null ? null : (
                <circle
                  className="gr-ring__arc"
                  data-tone={tone}
                  cx="60"
                  cy="60"
                  r={RADIUS}
                  fill="none"
                  strokeWidth="12"
                  strokeLinecap={score >= 100 ? "butt" : "round"}
                  transform="rotate(-90 60 60)"
                  style={{ "--target-offset": offset.toFixed(2) } as CSSProperties}
                />
              )}
              {BAND_EDGES.map((at) => (
                <line key={at} className="gr-ring__tick" strokeWidth="1.5" {...tick(at)} />
              ))}
              <text className="gr-ring__value" x="60" y="62" textAnchor="middle">
                {score ?? "–"}
              </text>
              <text className="gr-ring__unit" x="60" y="80" textAnchor="middle">
                out of 100
              </text>
            </svg>

            <div className="gr-meta">
              <h2 id="gr-score" className="gr-title">
                {BRAND.scorecard}
              </h2>
              {band ? (
                <p className="gr-badge" data-tone={tone}>
                  {band}
                </p>
              ) : (
                <p className="gr-note">{NO_SCORE}</p>
              )}
              <ol className="gr-bands" aria-label="Score bands">
                {BAND_SCALE.map((item) => (
                  <li key={item.name} data-tone={bandTone(item.name)} aria-current={item.name === band ? "true" : undefined}>
                    <span>{item.range}</span>
                    <span>{item.name}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div>
            <div className="gr-stack" role="img" aria-label={`Requirements by result: ${described || "none evaluated"}`}>
              {counts.map((item) => (item.count ? <span key={item.status} className="gr-swatch" data-status={item.status} style={{ flexGrow: item.count }} /> : null))}
            </div>
            <ul className="gr-legend">
              {counts.map((item) => (
                <li key={item.status}>
                  <span className="gr-swatch" data-status={item.status} />
                  {item.label} <strong>{item.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="gr-gaps">
          <div className="gr-gaps-head">
            <h2 id="gr-gaps" className="gr-title">
              Top Priority Gaps
            </h2>
            {view.top_gaps.length ? (
              <p className="gr-note">
                The {view.top_gaps.length} most important of {view.gap_total} {view.gap_total === 1 ? "requirement" : "requirements"} not compliant
              </p>
            ) : null}
          </div>
          {view.top_gaps.length ? (
            <ol className="gr-gaps">
              {view.top_gaps.map((gap, index) => {
                const copy = checkCopy(gap.control_id, gap.title);
                const label = chip(gap);
                return (
                  <li key={gap.control_id} className="gr-gap">
                    <div className="gr-gap__head">
                      <h3>
                        {index + 1}. {copy.title}
                      </h3>
                      <span className="gr-chip" data-tone={label.tone}>
                        {label.label}
                      </span>
                    </div>
                    {copy.issue ? (
                      <p>
                        <strong>Issue:</strong> {copy.issue}
                      </p>
                    ) : null}
                    {gap.references.length ? <p className="gr-ref">{gap.references.map(longCitation).join(" · ")}</p> : null}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="gr-note" style={{ marginTop: 12 }}>
              No gaps were found in the requirements we could evaluate.
            </p>
          )}
        </section>

        <section className="gr-full" aria-labelledby="gr-full">
          <div className="gr-full__head">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <h2 id="gr-full">In the Full Report</h2>
          </div>
          {view.more_gaps || view.to_confirm ? (
            <p>
              Not shown here: {view.more_gaps} more {view.more_gaps === 1 ? "requirement that is" : "requirements that are"} not compliant and {view.to_confirm}{" "}
              {view.to_confirm === 1 ? "finding that needs" : "findings that need"} your confirmation.
            </p>
          ) : null}
          <p>The full report adds the evidence behind each finding, a remediation plan for every gap with sample notice and consent wording, a domain-by-domain scorecard and a roadmap.</p>
          <p>
            <strong>Contact {BRAND.company} to get the full report.</strong>
          </p>
        </section>

        <p className="gr-disclaimer">
          This gap report summarises an assessment of information publicly visible on the website on {date}. It is not legal advice or a certification of compliance.
        </p>
      </main>
    </div>
  );
}
