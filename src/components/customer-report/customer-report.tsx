import Image from "next/image";
import type { ReactNode } from "react";
import type { ReportView, ScanSummary, Status, TrackerGrid } from "@/lib/dpdpa/types";
import { longCitation, PRIORITY } from "@/lib/dpdpa/copy";
import { findings, formatLongDate, hostOf, plural, priorityOrder, type Finding, } from "@/lib/dpdpa/format";
import { ABOUT, assessmentDate, BAND_MEANING, BAND_SCALE, bandTone, BRAND, checkCopy, CONFIRM, CONSENT_LEFT_OUT_SHORT, CONSENT_NOT_APPLICABLE_SHORT, CONTACT, contactDetails, CUSTOMER_STATUS, DISCLAIMER_FULL, DOMAIN, DOMAIN_INTRO, DOMAIN_WEIGHT_NOTE, getControlWeight, GLOSSARY, INTRO, issueParagraph, KEY_FINDINGS_NOTE, NO_SCORE, NOT_SCORED, owners, plainFinding, REMEDIATION_INTRO, reportId, ROADMAP, SAFE_ASSESSMENT, SCORE_EXPLAINED, SCORE_METHOD, SCORING_CHANGES, } from "@/lib/dpdpa/report-copy";
import { bandLabel } from "@/lib/dpdpa/band";
import { cn } from "@/lib/utils";
type Shown = Status | "NOT_SCORED";
const SHOWN_ORDER = ["PASS", "GAP", "UNCLEAR", "NOT_ASSESSABLE", "NOT_SCORED"] as const;
type Counted = (typeof SHOWN_ORDER)[number];
const SWATCH: Record<Counted, string> = {
    PASS: "bg-pass",
    GAP: "bg-gap",
    UNCLEAR: "bg-neutral-status/45",
    NOT_ASSESSABLE: "bg-info",
    NOT_SCORED: "bg-muted-foreground/20",
};
function shownLabel(s: Shown): string {
    return s === "NOT_SCORED" ? NOT_SCORED.label : CUSTOMER_STATUS[s].label;
}
type Contact = ReturnType<typeof contactDetails>;
type Props = {
    view: ReportView;
    grid: TrackerGrid | null;
    history: ScanSummary[];
    contact?: Contact;
};
export function CustomerReport({ view, grid, history, contact = contactDetails() }: Props) {
    const { report } = view;
    const all = findings(view);
    const byPriority = priorityOrder(view);
    const notApplicable = new Set(report.not_applicable_categories ?? []);
    const shown = (f: Finding): Shown => notApplicable.has(f.control.category) ? "NOT_SCORED" : f.result.status;
    const applicable = all.filter((f) => !notApplicable.has(f.control.category));
    const gaps = applicable.filter((f) => f.result.status === "GAP").sort(byPriority);
    const met = applicable.filter((f) => f.result.status === "PASS").sort(byPriority);
    const toConfirm = applicable
        .filter((f) => f.result.status === "UNCLEAR" || f.result.status === "NOT_ASSESSABLE")
        .sort(byPriority);
    const later = all.filter((f) => notApplicable.has(f.control.category));
    const deadline = formatLongDate(Object.values(view.controls)
        .map((c) => c.in_force_from)
        .sort()[0]);
    const assessedOn = formatLongDate(assessmentDate(report.scan_id, report.scanned_at));
    const policy = view.discovered_pages.policy ?? null;
    const counts = countShown(all.map(shown));
    const trackersSeen = (grid?.rows.length ?? 0) > 0;
    const noTracking = notApplicable.has("consent_trackers") && !trackersSeen;
    const highFixes = gaps.filter((f) => f.control.severity === "high" && !checkCopy(f.control.id, f.control.title).recommendation);
    return (<article className="customer-report mx-auto flex max-w-[860px] flex-col gap-10 bg-background px-6 py-10 text-[14px] leading-relaxed print:max-w-none print:gap-8 print:p-0">
      
      <Cover site={view.site} assessedOn={assessedOn} id={reportId(report.scan_id)}/>

      
      <section aria-labelledby="summary" className="flex flex-col gap-4">
        <SectionTitle id="summary">Brief Summary</SectionTitle>
        <p className="max-w-[78ch] text-[14px] leading-relaxed">{INTRO(view.site, deadline)}</p>
        <div className="grid gap-3 md:grid-cols-2 print:grid-cols-2">
          <Box title={SAFE_ASSESSMENT.title} compact>
            <p>{SAFE_ASSESSMENT.body}</p>
          </Box>
          <Box title={ABOUT.title} compact>
            <dl className="flex flex-col gap-1.5">
              <Term label="What we assessed">
                {ABOUT.what(view.site, policy ? hostOf(policy).replace(/^www\./, "") : null)}
              </Term>
              <Term label="How">{ABOUT.how}</Term>
              <Term label="Not covered">{ABOUT.notCovered}</Term>
            </dl>
          </Box>
        </div>
      </section>

      
      <ScoreSection view={view} counts={counts}/>

      
      <DomainScorecard view={view} all={all} shown={shown} grid={grid}/>

      
      <Compare view={view} history={history}/>

      
      <KeyFindings gaps={gaps} met={met} noTracking={noTracking}/>

      
      <Strengths items={met} noTracking={noTracking}/>

      
      <Confirmations items={toConfirm} later={later} trackersSeen={trackersSeen}/>

      
      <RemediationPlan gaps={gaps}/>

      
      <Roadmap steps={ROADMAP({
            deadline,
            high: highFixes.map((f) => checkCopy(f.control.id, f.control.title).title),
            rest: gaps.length - highFixes.length,
            toConfirm: toConfirm.length,
        })}/>

      
      <ContactSection contact={contact}/>

      
      <section aria-labelledby="disclaimer" className="print-keep flex flex-col gap-2 border-t pt-5">
        <h2 id="disclaimer" className="text-[15px] font-semibold">
          Disclaimer
        </h2>
        <p className="text-[13px] text-muted-foreground">{DISCLAIMER_FULL(assessedOn)}</p>
      </section>

      <section aria-labelledby="glossary" className="flex flex-col gap-3">
        <SectionTitle id="glossary">Glossary</SectionTitle>
        <dl className="grid gap-x-6 gap-y-2 text-[13px] md:grid-cols-2 print:grid-cols-2">
          {GLOSSARY.map((g) => (<div key={g.term} className="print-keep">
              <dt className="font-semibold">{g.term}</dt>
              <dd className="text-muted-foreground">{g.meaning}</dd>
            </div>))}
        </dl>
      </section>
    </article>);
}
export function BrandLockup({ size = "lg" }: {
    size?: "lg" | "sm";
}) {
    const lg = size === "lg";
    return (<div className="flex items-center gap-3">
      
      <Image src={BRAND.logo} alt="" width={lg ? 64 : 40} height={lg ? 64 : 40} priority={lg} className={cn("shrink-0 rounded-full", lg ? "size-16" : "size-10")}/>
      <div className="flex flex-col leading-tight">
        <span className={cn("font-medium tracking-wide text-muted-foreground uppercase", lg ? "text-[11px]" : "text-[10px]")}>
          {BRAND.tagline}
        </span>
        <span className={cn("font-semibold tracking-tight", lg ? "text-[18px]" : "text-[15px]")}>
          {BRAND.company}
        </span>
      </div>
    </div>);
}
function Cover({ site, assessedOn, id }: {
    site: string;
    assessedOn: string;
    id: string;
}) {
    return (<header className="flex flex-col gap-4 border-b-2 border-primary pb-4">
      <BrandLockup />
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight">
          {BRAND.reportTitle}
        </h1>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
          <CoverFact label="Prepared for">{site}</CoverFact>
          <CoverFact label="Prepared by">{BRAND.company}</CoverFact>
          <CoverFact label="Assessment date">{assessedOn}</CoverFact>
          <CoverFact label="Report ID">{id}</CoverFact>
        </dl>
      </div>
    </header>);
}
function CoverFact({ label, children }: {
    label: string;
    children: ReactNode;
}) {
    return (<div className="flex gap-1.5">
      <dt className="text-muted-foreground">{label}:</dt>
      <dd className="font-medium">{children}</dd>
    </div>);
}
function ScoreSection({ view, counts }: {
    view: ReportView;
    counts: Counts;
}) {
    const score = view.report.overall_score;
    const scored = score !== null && score !== undefined;
    const notScored = counts.UNCLEAR + counts.NOT_ASSESSABLE + counts.NOT_SCORED;
    const band = bandLabel(view.band, scored ? score : null);
    return (<section aria-labelledby="score" className="print-keep flex flex-col gap-3 rounded-xl border p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center print:flex-row print:items-center">
        <ScoreRing score={scored ? score : null} band={band}/>
        <div className="flex min-w-0 flex-col gap-2">
          <h2 id="score" className="text-[15px] font-semibold text-muted-foreground">
            {BRAND.scorecard}
          </h2>
          <p className={cn("self-start rounded-lg px-3 py-1 text-[24px] leading-tight font-semibold", BAND_BADGE[bandTone(band)])}>
            {band}
          </p>
          <p className="max-w-[62ch]">
            {scored ? SCORE_EXPLAINED(score, band, notScored) : NO_SCORE}{" "}
            {BAND_MEANING[band] && scored ? BAND_MEANING[band] : ""}
          </p>
        </div>
      </div>

      
      <ol className="grid grid-cols-2 gap-1 text-[12px] sm:grid-cols-4 print:grid-cols-4" aria-label="Score bands">
        {BAND_SCALE.map((b) => {
            const current = b.name === band;
            return (<li key={b.name} className={cn("flex flex-col rounded-md border border-l-4 px-3 py-2", BAND_BORDER[bandTone(b.name)], current ? "bg-muted font-semibold" : "text-muted-foreground")}>
              <span className="tabular-nums">{b.range}</span>
              <span>
                {b.name}
                {current && <span className="sr-only"> (this assessment)</span>}
              </span>
            </li>);
        })}
      </ol>

      <div className="flex flex-col gap-2">
        <StackBar counts={counts} label="Requirements by result"/>
        <Legend counts={counts}/>
        {counts.INFO > 0 && (<p className="text-[12px] text-muted-foreground">
            Plus {plural(counts.INFO, "observation")} for your information, not applicable to score.
          </p>)}
      </div>
    </section>);
}
const BAND_BADGE = {
    gap: "bg-gap-subtle text-gap ring-1 ring-gap/40",
    caution: "bg-caution-subtle text-caution ring-1 ring-caution-fill",
    pass: "bg-pass-subtle text-pass ring-1 ring-pass/40",
    neutral: "bg-muted text-foreground",
} as const;
const TONE_STROKE = {
    gap: "var(--gap)",
    caution: "var(--caution-fill)",
    pass: "var(--pass)",
    neutral: "var(--neutral-status)",
} as const;
const BAND_BORDER = {
    gap: "border-l-gap",
    caution: "border-l-caution-fill",
    pass: "border-l-pass",
    neutral: "border-l-border",
} as const;
function ScoreRing({ score, band }: {
    score: number | null;
    band: string;
}) {
    const r = 52;
    const circumference = 2 * Math.PI * r;
    const filled = score === null ? 0 : (Math.min(Math.max(score, 0), 100) / 100) * circumference;
    const tick = (at: number) => {
        const a = ((at / 100) * 360 - 90) * (Math.PI / 180);
        return {
            x1: 60 + (r - 9) * Math.cos(a),
            y1: 60 + (r - 9) * Math.sin(a),
            x2: 60 + (r + 9) * Math.cos(a),
            y2: 60 + (r + 9) * Math.sin(a),
        };
    };
    return (<svg viewBox="0 0 120 120" className="size-32 shrink-0" role="img" aria-label={score === null ? "No score" : `Score ${score} out of 100: ${band}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--muted)" strokeWidth="12"/>
      {score !== null && score > 0 && (<circle cx="60" cy="60" r={r} fill="none" stroke={TONE_STROKE[bandTone(band)]} strokeWidth="12" strokeLinecap={score < 100 ? "round" : "butt"} strokeDasharray={`${filled} ${circumference}`} transform="rotate(-90 60 60)"/>)}
      
      {[40.5, 75.5].map((at) => (<line key={at} {...tick(at)} stroke="var(--card)" strokeWidth="1.5"/>))}
      <text x="60" y={score === null ? 64 : 62} textAnchor="middle" className="fill-foreground font-semibold" style={{ fontSize: score === null ? 14 : 34 }}>
        {score === null ? "Not applicable" : score}
      </text>
      {score !== null && (<text x="60" y="80" textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 11 }}>
          out of 100
        </text>)}
    </svg>);
}
type Counts = Record<Counted, number> & {
    INFO: number;
};
function countShown(statuses: Shown[]): Counts {
    const c = { PASS: 0, GAP: 0, UNCLEAR: 0, NOT_ASSESSABLE: 0, NOT_SCORED: 0, INFO: 0 };
    for (const s of statuses)
        c[s] += 1;
    return c;
}
function StackBar({ counts, label, className, }: {
    counts: Partial<Record<Counted, number>>;
    label: string;
    className?: string;
}) {
    const total = SHOWN_ORDER.reduce((n, s) => n + (counts[s] ?? 0), 0);
    return (<div role="img" aria-label={`${label}: ${SHOWN_ORDER.filter((s) => (counts[s] ?? 0) > 0)
            .map((s) => `${counts[s] ?? 0} ${shownLabel(s)}`)
            .join(", ")}`} className={cn("flex h-4 w-full gap-0.5 overflow-hidden rounded-sm", className)}>
      {total === 0 ? (<span className="flex-1 bg-muted"/>) : (SHOWN_ORDER.filter((s) => (counts[s] ?? 0) > 0).map((s) => (<span key={s} className={SWATCH[s]} style={{ flexGrow: counts[s] ?? 0 }}/>)))}
    </div>);
}
function Legend({ counts }: {
    counts: Partial<Record<Counted, number>>;
}) {
    return (<ul className="flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
      {SHOWN_ORDER.filter((s) => s !== "NOT_SCORED" || (counts[s] ?? 0) > 0).map((s) => (<li key={s} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-3 rounded-[2px]", SWATCH[s])}/>
          <span>{shownLabel(s)}</span>
          <span className="font-semibold tabular-nums">{counts[s] ?? 0}</span>
        </li>))}
    </ul>);
}
type DomainView = {
    category: string;
    items: Finding[];
    weight: number | null;
    state: "scored" | "not_applicable" | "not_scored" | "observation";
    earned: number | null;
    percent: number | null;
};
function domainViews(view: ReportView, all: Finding[]): DomainView[] {
    const order = [
        ...view.category_order,
        ...Object.keys(DOMAIN).filter((c) => !view.category_order.includes(c)),
    ].filter((c) => all.some((f) => f.control.category === c));
    const notApplicable = new Set(view.report.not_applicable_categories ?? []);
    return order.map((category) => {
        const items = all.filter((f) => f.control.category === category);
        const weight = view.category_weights[category];
        if (weight === undefined) {
            return { category, items, weight: null, state: "observation", earned: null, percent: null };
        }
        if (notApplicable.has(category)) {
            return { category, items, weight, state: "not_applicable", earned: null, percent: null };
        }
        const hasAssessed = items.some((f) => f.result.status === "PASS" || f.result.status === "GAP");
        if (!hasAssessed) {
            return { category, items, weight, state: "not_applicable", earned: null, percent: null };
        }
        const compliantItems = items.filter((f) => f.result.status === "PASS");
        const earnedCalculated = compliantItems.reduce((acc, f) => {
            const w = getControlWeight(f.control.id, view.control_weights, weight, items.length);
            return acc + w;
        }, 0);
        const earned = Math.min(Number(earnedCalculated.toFixed(2)), weight);
        const percent = weight > 0 ? Math.round((earned / weight) * 100) : 0;
        return {
            category,
            items,
            weight,
            state: "scored",
            earned,
            percent,
        };
    });
}
function DomainScorecard({ view, all, shown, grid, }: {
    view: ReportView;
    all: Finding[];
    shown: (f: Finding) => Shown;
    grid: TrackerGrid | null;
}) {
    const domains = domainViews(view, all);
    const weights = domains
        .filter((d) => d.weight !== null)
        .map((d) => `${DOMAIN[d.category]?.name ?? d.category} ${d.weight}`);
    return (<section aria-labelledby="domains" className="flex flex-col gap-4">
      <SectionTitle id="domains">Domain-by-Domain Scorecard</SectionTitle>
      <p>{DOMAIN_INTRO(view.site, domains.length)}</p>
      <DomainOverview domains={domains}/>
      <p className="text-[12px] text-muted-foreground">
        {SCORE_METHOD(weights)} {DOMAIN_WEIGHT_NOTE}
      </p>
      <div className="grid gap-3 md:grid-cols-2 print:grid-cols-2">
        {domains.map((d) => d.state === "observation" ? (<ObservationCard key={d.category} category={d.category} items={d.items} grid={grid}/>) : (<DomainCard key={d.category} domain={d} shown={shown} view={view} observed={domainObservations(d.category, view, grid)} trackersSeen={(grid?.rows.length ?? 0) > 0}/>))}
      </div>
    </section>);
}
function DomainOverview({ domains }: {
    domains: DomainView[];
}) {
    return (<table className="print-keep w-full table-fixed border-collapse text-[13px]">
      <caption className="sr-only">Score by domain</caption>
      <thead>
        <tr className="border-b text-left text-[12px] text-muted-foreground">
          <th className="py-1.5 pr-2 font-medium">Domain</th>
          <th className="w-[4.5rem] py-1.5 pr-3 text-right font-medium">Weight</th>
          <th className="w-[38%] py-1.5 pr-3 font-medium">Points earned</th>
          <th className="w-[11rem] py-1.5 text-right font-medium">Score</th>
        </tr>
      </thead>
      <tbody>
        {domains.map((d) => (<tr key={d.category} className="border-b border-border/60 last:border-0">
            <td className="py-2 pr-2 font-medium">{DOMAIN[d.category]?.name ?? d.category}</td>
            <td className="py-2 pr-3 text-right text-muted-foreground tabular-nums">
              {d.weight === null ? "0" : d.weight}
            </td>
            <td className="py-2 pr-3">
              {d.weight !== null && d.state === "scored" ? (<div className="flex h-2.5 overflow-hidden rounded-full bg-gap/80" style={{ width: `${(d.weight / 35) * 100}%` }} aria-hidden>
                  <span className="bg-pass" style={{
                    width: `${d.weight > 0 ? ((d.earned ?? 0) / d.weight) * 100 : 0}%`,
                }}/>
                </div>) : (<div className="h-2.5 rounded-full border border-dashed border-muted-foreground/40" style={{ width: d.weight === null ? "0" : `${(d.weight / 35) * 100}%` }} aria-hidden/>)}
            </td>
            <td className="py-2 text-right">
              <DomainScoreText domain={d}/>
            </td>
          </tr>))}
      </tbody>
    </table>);
}
function DomainScoreText({ domain: d, large = false }: {
    domain: DomainView;
    large?: boolean;
}) {
    if (d.state === "scored") {
        const earnedVal = d.earned ?? 0;
        return (<span className={cn("font-semibold tabular-nums", large ? "text-[18px]" : "text-[14px]")}>
        {formatPoints(earnedVal)}
        <span className="text-[12px] font-normal text-muted-foreground"> out of {d.weight}</span>
      </span>);
    }
    const label = d.state === "observation" ? "Observation" : "Not applicable";
    return <span className="text-[12px] font-semibold text-muted-foreground">{label}</span>;
}
function DomainHeading({ category, right }: {
    category: string;
    right: ReactNode;
}) {
    const d = DOMAIN[category];
    return (<div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col">
        <h3 className="text-[15px] leading-snug font-semibold">{d?.name ?? category}</h3>
        {d && <span className="text-[11px] text-muted-foreground">{d.reference}</span>}
      </div>
      <div className="shrink-0 text-right leading-snug">{right}</div>
    </div>);
}
function formatPoints(n: number): string {
    if (Number.isInteger(n))
        return String(n);
    const s2 = n.toFixed(2);
    if (s2.endsWith(".00"))
        return String(Math.round(n));
    return s2;
}
function DomainCard({ domain: d, shown, view, observed, trackersSeen = false, }: {
    domain: DomainView;
    shown: (f: Finding) => Shown;
    view: ReportView;
    observed: Row[];
    trackersSeen?: boolean;
}) {
    const hasTrackers = trackersSeen || observed.some((r) => r.trackers);
    return (<Card compact>
      <DomainHeading category={d.category} right={<>
            <DomainScoreText domain={d} large/>
            <span className="block text-[11px] text-muted-foreground">
              Weight {d.weight} of 100{d.state === "scored" ? "" : ", not counted"}
            </span>
          </>}/>
      {d.state === "not_applicable" && (<p className="text-[12px]">
          {hasTrackers ? CONSENT_LEFT_OUT_SHORT : CONSENT_NOT_APPLICABLE_SHORT}
        </p>)}
      {observed.length > 0 && <Observed rows={observed}/>}
      <table className="w-full table-fixed border-collapse text-[12px]">
        <thead>
          <tr className="border-b text-left text-[11px] text-muted-foreground">
            <th className="py-1 pr-2 font-medium">Requirement</th>
            <th className="w-[3.4rem] py-1 pr-2 text-right font-medium">Weight</th>
            <th className="w-[7.6rem] py-1 font-medium">Result</th>
          </tr>
        </thead>
        <tbody>
          {d.items.map((f) => {
            const w = getControlWeight(f.control.id, view.control_weights, d.weight, d.items.length);
            return (<tr key={f.control.id} className="border-b border-border/50 align-top last:border-0">
                <td className="py-1 pr-2 leading-snug">
                  {checkCopy(f.control.id, f.control.title).title}
                </td>
                <td className="py-1 pr-2 text-right text-muted-foreground tabular-nums">
                  {`${w.toFixed(2)}%`}
                </td>
                <td className="py-1 leading-snug">
                  <StatusDot status={shown(f)}/>
                </td>
              </tr>);
        })}
        </tbody>
      </table>
    </Card>);
}
function Observed({ rows }: {
    rows: Row[];
}) {
    return (<dl className="flex flex-col gap-0.5 rounded-md bg-muted/60 px-2.5 py-1.5 text-[12px]">
      {rows.map((r) => (<div key={r.label} className="flex flex-col">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">{r.label}</dt>
            <dd className="text-right font-semibold">{r.value}</dd>
          </div>
          {r.detail && <dd className="text-[11px] text-muted-foreground">{r.detail}</dd>}
        </div>))}
    </dl>);
}
function ObservationCard({ category, items, grid, }: {
    category: string;
    items: Finding[];
    grid: TrackerGrid | null;
}) {
    const rows = items.flatMap((f) => observationRows(f, grid));
    return (<Card compact>
      <DomainHeading category={category} right={<>
            <span className="block text-[12px] font-semibold text-muted-foreground">
              Observation
            </span>
            <span className="block text-[11px] text-muted-foreground">
              Weight 0, not applicable
            </span>
          </>}/>
      <p className="text-[12px] text-muted-foreground">{DOMAIN[category]?.covers}</p>
      <dl className="flex flex-col gap-1.5 text-[12px]">
        {rows.map((r) => (<div key={r.label} className="flex flex-col">
            <div className="flex items-baseline justify-between gap-3">
              <dt>{r.label}</dt>
              <dd className="text-right font-semibold">{r.value}</dd>
            </div>
            {r.detail && <p className="text-[11px] text-muted-foreground">{r.detail}</p>}
          </div>))}
      </dl>
    </Card>);
}
type Row = {
    label: string;
    value: string;
    detail?: string;
    trackers?: boolean;
};
function domainObservations(category: string, view: ReportView, grid: TrackerGrid | null): Row[] {
    const status = new Map(view.report.results.map((r) => [r.control_id, r.status]));
    if (category === "consent_trackers") {
        const banner = view.scenarios.find((s) => s.scenario === "S1")?.banner_found ?? null;
        const tracking = grid ? grid.rows.length : null;
        return [
            {
                label: "Cookie banner",
                value: banner === null ? "Not recorded" : banner ? "Present" : "Not present",
            },
            {
                label: "Tracking tools",
                value: tracking === null
                    ? "Not recorded"
                    : tracking === 0
                        ? "None found in 3 visits"
                        : `${plural(tracking, "tool")} found`,
                trackers: (tracking ?? 0) > 0,
                detail: grid && grid.rows.length > 0
                    ? grid.rows
                        .map((r) => r.vendor)
                        .slice(0, 8)
                        .join(", ")
                    : undefined,
            },
        ];
    }
    if (category === "notice") {
        const policy = view.discovered_pages.policy;
        const policyHost = policy ? hostOf(policy).replace(/^www\./, "") : null;
        return [
            {
                label: "Privacy notice",
                value: policy ? "Found" : "Not found",
                detail: policy && policyHost && policyHost !== view.site ? `Hosted on ${policyHost}.` : undefined,
            },
        ];
    }
    if (category === "contact_grievance") {
        const complaint = view.discovered_pages.grievance;
        return [
            {
                label: "Complaint page",
                value: complaint ? "Found" : "Not found",
                detail: !complaint && status.get("G-01") === "PASS"
                    ? "A privacy contact is listed in the notice."
                    : undefined,
            },
        ];
    }
    return [];
}
function observationRows({ result, control }: Finding, grid: TrackerGrid | null): Row[] {
    const copy = checkCopy(control.id, control.title);
    const details = result.details ?? {};
    if (control.id === "I-01") {
        const first = result.summary.split(";")[0] ?? "";
        const https = /^Served over HTTPS/i.test(result.summary);
        return [
            {
                label: copy.title,
                value: https ? "Enabled" : "See note",
                detail: https ? plainFinding(first) : plainFinding(result.summary),
            },
        ];
    }
    if (control.id === "I-02") {
        const domains = Array.isArray(details.third_party_domains)
            ? (details.third_party_domains as {
                domain?: unknown;
            }[])
                .map((d) => (typeof d.domain === "string" ? d.domain : null))
                .filter((d): d is string => d !== null)
            : [];
        const trackers = grid ? grid.rows.length : null;
        return [
            {
                label: "Third-party services contacted",
                value: String(domains.length),
                detail: domains.length > 0 ? domains.join(", ") : undefined,
            },
            ...(trackers !== null
                ? [{ label: "Known tracking tools among them", value: String(trackers) }]
                : []),
        ];
    }
    if (control.id === "E-01") {
        const contrary = Array.isArray(details.contrary) ? details.contrary.length : 0;
        const consistent = Array.isArray(details.consistent) ? details.consistent.length : 0;
        return [
            {
                label: "Data retention period",
                value: contrary > 0
                    ? "Needs review"
                    : consistent > 0
                        ? "Stated in privacy notice"
                        : "Not stated in privacy notice",
                detail: contrary > 0
                    ? "The notice describes keeping data longer than it is needed. " + copy.todo
                    : consistent > 0
                        ? undefined
                        : copy.todo,
            },
        ];
    }
    return [{ label: copy.title, value: CUSTOMER_STATUS[result.status].label }];
}
function Compare({ view, history }: {
    view: ReportView;
    history: ScanSummary[];
}) {
    const current = view.report;
    const previous = history
        .filter((s) => s.scan_id !== current.scan_id && Date.parse(s.scanned_at) < Date.parse(current.scanned_at))
        .sort((a, b) => Date.parse(b.scanned_at) - Date.parse(a.scanned_at))[0];
    if (!previous)
        return null;
    const shownIn = (statuses: [
        string,
        Status
    ][], notApplicable: string[]) => statuses.map(([id, s]): [
        string,
        Shown
    ] => [
        id,
        notApplicable.includes(view.controls[id]?.category ?? "") ? "NOT_SCORED" : s,
    ]);
    const before = new Map(shownIn(previous.strip, previous.not_applicable_categories ?? []));
    const now = shownIn(current.results.map((r): [
        string,
        Status
    ] => [r.control_id, r.status]), current.not_applicable_categories ?? []);
    const moved = now.filter(([id, s]) => before.has(id) && before.get(id) !== s);
    const changes = SCORING_CHANGES.filter((c) => Date.parse(`${c.date}T00:00:00Z`) > Date.parse(previous.scanned_at) &&
        Date.parse(`${c.date}T00:00:00Z`) <= Date.parse(current.scanned_at));
    const scoreMoved = previous.overall_score !== current.overall_score;
    const prevDate = formatLongDate(assessmentDate(previous.scan_id, previous.scanned_at));
    const nowDate = formatLongDate(assessmentDate(current.scan_id, current.scanned_at));
    const prevCounts = countShown([...before.values()]);
    const nowCounts = countShown(now.map(([, s]) => s));
    return (<section aria-labelledby="change" className="flex flex-col gap-3">
      <SectionTitle id="change">Change Since Last Assessment</SectionTitle>
      <p>
        Compared with the assessment of {prevDate}: score {previous.overall_score ?? "—"} →{" "}
        <span className="font-semibold">{current.overall_score ?? "—"}</span>.{" "}
        {moved.length === 0
            ? "No requirement changed its result between the two assessments."
            : `${plural(moved.length, "requirement")} changed result.`}
      </p>
      {scoreMoved && changes.length > 0 && (<Box title="Why your score changed" tone="info">
          {changes.map((c) => (<p key={c.date}>
              The scoring method was updated on {formatLongDate(c.date)}. {c.note}
            </p>))}
          {moved.length === 0 && (<p>
              Your website&apos;s results are the same as before; only the way they are weighted
              changed.
            </p>)}
        </Box>)}
      <div className="flex flex-col gap-2">
        {[
            { date: prevDate, counts: prevCounts },
            { date: nowDate, counts: nowCounts },
        ].map((row) => (<div key={row.date} className="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-3">
            <span className="text-[13px] text-muted-foreground">{row.date}</span>
            <StackBar counts={row.counts} label={`Results on ${row.date}`}/>
          </div>))}
        <Legend counts={nowCounts}/>
      </div>
      {moved.length > 0 && (<table className="w-full table-fixed border-collapse text-[13px]">
          <thead>
            <tr className="border-b text-left text-[12px] text-muted-foreground">
              <th className="py-1 pr-2 font-semibold">Requirement</th>
              <th className="w-[14rem] py-1 pr-2 font-semibold">{prevDate}</th>
              <th className="w-[14rem] py-1 font-semibold">{nowDate}</th>
            </tr>
          </thead>
          <tbody>
            {moved.map(([id, s]) => (<tr key={id} className="border-b border-border/60 align-top last:border-0">
                <td className="py-1.5 pr-2">
                  {checkCopy(id, view.controls[id]?.title ?? id).title}
                </td>
                <td className="py-1.5 pr-2">
                  <StatusText status={before.get(id)!}/>
                </td>
                <td className="py-1.5">
                  <StatusText status={s}/>
                </td>
              </tr>))}
          </tbody>
        </table>)}
    </section>);
}
function KeyFindings({ gaps, met, noTracking, }: {
    gaps: Finding[];
    met: Finding[];
    noTracking: boolean;
}) {
    const compliant = [
        ...(noTracking ? ["No tracking tools were found on your website."] : []),
        ...met.map((f) => checkCopy(f.control.id, f.control.title).strength).filter(Boolean),
    ].slice(0, 4);
    const notCompliant = [
        ...gaps.filter((f) => !checkCopy(f.control.id, f.control.title).recommendation),
        ...gaps.filter((f) => checkCopy(f.control.id, f.control.title).recommendation),
    ].slice(0, 4);
    return (<section aria-labelledby="key-findings" className="flex flex-col gap-3">
      <SectionTitle id="key-findings">Key Findings</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
        <Box title="What is Compliant" tone="pass">
          {compliant.length === 0 ? (<p>None of the requirements we evaluated is fully in place yet.</p>) : (<ul className="list-disc pl-4">
              {compliant.map((w) => (<li key={w}>{w}</li>))}
            </ul>)}
        </Box>
        <Box title="What is Not Compliant" tone="gap">
          {notCompliant.length === 0 ? (<p>None of the requirements we evaluated is not compliant.</p>) : (<ul className="list-disc pl-4">
              {notCompliant.map((f) => {
                const c = checkCopy(f.control.id, f.control.title);
                return (<li key={f.control.id}>
                    {c.issue || c.title}
                    <span className="text-muted-foreground"> ({PRIORITY[f.control.severity]})</span>
                  </li>);
            })}
            </ul>)}
        </Box>
      </div>
      <p className="text-[12px] text-muted-foreground">{KEY_FINDINGS_NOTE}</p>
    </section>);
}
function Strengths({ items, noTracking }: {
    items: Finding[];
    noTracking: boolean;
}) {
    const listed = items.filter((f) => checkCopy(f.control.id, f.control.title).strength);
    if (listed.length === 0 && !noTracking)
        return null;
    return (<section aria-labelledby="strengths" className="flex flex-col gap-3">
      <SectionTitle id="strengths">Your Strengths</SectionTitle>
      <p>
        These requirements are already in place on your website. Keep them in place as your website
        changes.
      </p>
      <ul className="flex flex-col gap-2 print:block print:space-y-2">
        {noTracking && (<li className="print-keep flex gap-3">
            <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-pass"/>
            <span>
              Your website runs no tracking tools, so visitors are not followed by analytics or
              advertising services.
            </span>
          </li>)}
        {listed.map((f) => {
            const c = checkCopy(f.control.id, f.control.title);
            return (<li key={f.control.id} className="print-keep flex gap-3">
              <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-pass"/>
              <span>
                {c.strength}
                {c.caveat && <span className="text-muted-foreground"> {c.caveat}</span>}
              </span>
            </li>);
        })}
      </ul>
    </section>);
}
function Confirmations({ items, later, trackersSeen, }: {
    items: Finding[];
    later: Finding[];
    trackersSeen: boolean;
}) {
    if (items.length === 0 && later.length === 0)
        return null;
    return (<section aria-labelledby="confirm" className="flex flex-col gap-3">
      <SectionTitle id="confirm">{CONFIRM.title}</SectionTitle>
      {items.length > 0 && (<>
          <p>{CONFIRM.intro}</p>
          <ol className="flex flex-col gap-3 print:block print:space-y-3">
            {items.map((f) => {
                const c = checkCopy(f.control.id, f.control.title);
                return (<li key={f.control.id} className="print-keep flex flex-col gap-1 rounded-xl border border-l-4 border-l-info p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{c.title}</h3>
                    <StatusText status={f.result.status}/>
                  </div>
                  <p className="text-[13px]">{c.confirm}</p>
                </li>);
            })}
          </ol>
        </>)}
      {later.length > 0 && (<div className="print-keep flex flex-col gap-2 rounded-xl border p-5">
          <h3 className="font-semibold">{trackersSeen ? CONFIRM.laterLeftOut : CONFIRM.later}</h3>
          <p className="text-[13px] text-muted-foreground">
            {trackersSeen ? CONFIRM.laterIntroLeftOut : CONFIRM.laterIntro}
          </p>
          <ul className="flex flex-col gap-1.5 text-[13px] print:block print:space-y-1.5">
            {later.map((f) => {
                const c = checkCopy(f.control.id, f.control.title);
                return (<li key={f.control.id} className="flex gap-3">
                  <span aria-hidden className="mt-1 size-3.5 shrink-0 rounded-[3px] border-2"/>
                  <span>
                    <span className="font-medium">{c.title}.</span> {c.ifTracking ?? c.todo}
                  </span>
                </li>);
            })}
          </ul>
        </div>)}
    </section>);
}
function RemediationPlan({ gaps }: {
    gaps: Finding[];
}) {
    return (<section aria-labelledby="actions" className="flex flex-col gap-4">
      <SectionTitle id="actions">Remediation Plan</SectionTitle>
      {gaps.length === 0 ? (<p>
          None of the requirements we evaluated is not compliant, so there is nothing to fix right
          now. Keep working through the findings that need your confirmation.
        </p>) : (<>
          <p>{REMEDIATION_INTRO}</p>
          <ol className="flex flex-col gap-4 print:block print:space-y-4">
            {gaps.map((f, i) => (<RemediationItem key={f.control.id} n={i + 1} finding={f}/>))}
          </ol>
        </>)}
    </section>);
}
function RemediationItem({ n, finding }: {
    n: number;
    finding: Finding;
}) {
    const { control, result } = finding;
    const c = checkCopy(control.id, control.title);
    const priority = c.recommendation ? "Recommendation" : PRIORITY[control.severity];
    return (<li className="print-keep flex flex-col gap-2 rounded-xl border p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[16px] font-semibold">
          {n}. {c.title}
        </h3>
        <Chip tone={c.recommendation ? "info" : control.severity === "high" ? "gap" : "plain"}>
          {priority}
        </Chip>
      </div>
      <p className="text-[12px] text-muted-foreground">
        <span className="font-semibold">Owner: </span>
        {owners(c.lead)}
      </p>
      <p>
        <span className="font-semibold">Issue: </span>
        {issueParagraph(c, result.summary)}
      </p>
      <p>
        <span className="font-semibold">Recommended Fix: </span>
        {c.recommendation ? `${c.recommendation} ${c.todo}` : c.todo}
      </p>
      {c.sample && (<blockquote className="rounded-md border-l-4 border-primary bg-muted/50 px-4 py-2 font-serif text-[14px]">
          <span className="mb-0.5 block font-sans text-[12px] font-semibold text-muted-foreground">
            Sample Wording
          </span>
          {c.sample}
        </blockquote>)}
      <p className="text-[11px] text-muted-foreground">
        <span className="font-semibold">Regulatory Reference: </span>
        {control.references.map(longCitation).join("; ")}
      </p>
    </li>);
}
function Roadmap({ steps }: {
    steps: ReturnType<typeof ROADMAP>;
}) {
    return (<section aria-labelledby="roadmap" className="flex flex-col gap-3">
      <SectionTitle id="roadmap">Roadmap</SectionTitle>
      <ol className="grid gap-3 md:grid-cols-2 print:grid-cols-2">
        {steps.map((step, i) => (<li key={step.when} className="flex flex-col gap-1 rounded-xl border p-4">
            <span className="text-[12px] font-semibold text-primary">
              {i + 1}. {step.when}
            </span>
            <span className="font-semibold">{step.title}</span>
            <span className="text-[13px] text-muted-foreground">{step.body}</span>
          </li>))}
      </ol>
    </section>);
}
function ContactSection({ contact }: {
    contact: Contact;
}) {
    return (<section aria-labelledby="contact" className="print-keep flex flex-col gap-3 rounded-xl border border-t-4 border-t-primary p-6">
      <SectionTitle id="contact">{CONTACT.title}</SectionTitle>
      <BrandLockup size="sm"/>
      <p>{CONTACT.body}</p>
      <dl className="flex flex-col gap-1">
        <Term label="Company">{BRAND.company}</Term>
        <Term label="Email">{contact.email}</Term>
        <Term label="Phone">{contact.phone}</Term>
      </dl>
      <p className="font-medium">{CONTACT.cta}</p>
    </section>);
}
function SectionTitle({ id, children }: {
    id: string;
    children: ReactNode;
}) {
    return (<h2 id={id} className="text-[20px] font-semibold tracking-tight">
      {children}
    </h2>);
}
const BOX_TONE = {
    plain: "",
    pass: "border-t-4 border-t-pass",
    gap: "border-t-4 border-t-gap",
    info: "border-t-4 border-t-info",
} as const;
function Box({ title, tone = "plain", compact = false, children, }: {
    title: string;
    tone?: keyof typeof BOX_TONE;
    compact?: boolean;
    children: ReactNode;
}) {
    return (<div className={cn("print-keep flex flex-col rounded-xl border", compact ? "gap-1.5 p-4" : "gap-2 p-5", BOX_TONE[tone])}>
      <h3 className="font-semibold">{title}</h3>
      <div className={cn("flex flex-col", compact ? "gap-1.5 text-[12.5px]" : "gap-2 text-[13px]")}>
        {children}
      </div>
    </div>);
}
function Card({ children, compact = false }: {
    children: ReactNode;
    compact?: boolean;
}) {
    return (<div className={cn("print-keep flex flex-col rounded-xl border", compact ? "gap-2 p-4" : "gap-2 p-5")}>
      {children}
    </div>);
}
function Term({ label, children }: {
    label: string;
    children: ReactNode;
}) {
    return (<div>
      <dt className="inline font-semibold">{label}: </dt>
      <dd className="inline">{children}</dd>
    </div>);
}
const CHIP_TONE = {
    gap: "bg-gap-subtle text-gap",
    info: "bg-info-subtle text-info",
    plain: "bg-muted text-foreground",
} as const;
function Chip({ tone, children }: {
    tone: keyof typeof CHIP_TONE;
    children: ReactNode;
}) {
    return (<span className={cn("rounded-sm px-2 py-0.5 text-[12px] font-medium whitespace-nowrap", CHIP_TONE[tone])}>
      {children}
    </span>);
}
const STATUS_TEXT: Record<Shown, string> = {
    PASS: "text-pass",
    GAP: "text-gap",
    UNCLEAR: "text-neutral-status",
    NOT_ASSESSABLE: "text-info",
    INFO: "text-info",
    NOT_SCORED: "text-muted-foreground",
};
const DOT: Record<Shown, string> = {
    PASS: "bg-pass",
    GAP: "bg-gap",
    UNCLEAR: "bg-neutral-status/60",
    NOT_ASSESSABLE: "bg-info",
    INFO: "bg-info",
    NOT_SCORED: "border border-muted-foreground/50",
};
function StatusDot({ status }: {
    status: Shown;
}) {
    return (<span className={cn("flex gap-1.5 font-medium", STATUS_TEXT[status])}>
      <span aria-hidden className={cn("mt-[0.3em] size-2 shrink-0 rounded-full", DOT[status])}/>
      <span>{shownLabel(status)}</span>
    </span>);
}
function StatusText({ status }: {
    status: Shown;
}) {
    return (<span className={cn("text-[12px] font-semibold", STATUS_TEXT[status])}>
      {shownLabel(status)}
    </span>);
}
