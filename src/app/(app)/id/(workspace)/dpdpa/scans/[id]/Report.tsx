import Link from "next/link";
import type { ReactNode } from "react";
import { scoreColour, when } from "@/components/app/dpdpa";
import {
  RESULT_MEANING,
  RULES_FROM_TEXT,
  SEVERITY_NAME,
  bySeverity,
  contactPage,
  domainName,
  noticePage,
  shortRef,
  type Change,
  type Domain,
  type Entry,
  type Found,
} from "@/lib/dpdpa/report";
import { controlPoints, isAttestable } from "@/lib/dpdpa/attest";
import { STATUS_NAME, type EvidenceRef, type LawExcerpt, type ReportView, type Status } from "@/lib/dpdpa/types";

import { AttestBox, AttestedScore } from "./Attest";

export function evidenceLink(scanId: string, path: string) {
  return `/api/dpdpa/scans/${encodeURIComponent(scanId)}/evidence?${new URLSearchParams({ path })}`;
}

type IconName = "ok" | "gap" | "unclear" | "confirm" | "info" | "none" | "out";

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
  if (name === "out")
    return (
      <svg {...common}>
        <path d="M8 4H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3 M11 3h6v6 M17 3l-8 8" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="10" cy="10" r="7.5" strokeDasharray={name === "confirm" ? "2.4 2.4" : undefined} />
      {name === "ok" ? <path d="m6.8 10.2 2.2 2.2 4.2-4.6" /> : null}
      {name === "gap" ? <path d="m7.6 7.6 4.8 4.8 M12.4 7.6l-4.8 4.8" /> : null}
      {name === "unclear" ? <path d="M8.2 8a1.9 1.9 0 1 1 2.7 1.7c-.6.3-.9.7-.9 1.3 M10 13.6v.1" /> : null}
      {name === "info" ? <path d="M10 9.2v4 M10 6.6v.1" /> : null}
      {name === "none" ? <path d="M6.8 10h6.4" /> : null}
    </svg>
  );
}

const BADGE: Record<Status, { tone: string; icon: IconName }> = {
  GAP: { tone: "gap", icon: "gap" },
  PASS: { tone: "ok", icon: "ok" },
  UNCLEAR: { tone: "muted", icon: "unclear" },
  NOT_ASSESSABLE: { tone: "muted", icon: "confirm" },
  INFO: { tone: "info", icon: "info" },
};

export function Badge({ status }: { status: Status }) {
  const { tone, icon } = BADGE[status];
  return (
    <span className={`rp-badge rp-badge--${tone}`} data-status={status}>
      <Icon name={icon} size={15} />
      {STATUS_NAME[status]}
    </span>
  );
}

const SEG: Record<Status, string> = { GAP: "gap", PASS: "ok", UNCLEAR: "unclear", NOT_ASSESSABLE: "confirm", INFO: "info" };

function Ring({ domains, score, band, summary }: { domains: Domain[]; score: number | null; band: string; summary: string }) {
  const segments = domains.flatMap((domain) => [...domain.entries].sort((a, b) => a.id.localeCompare(b.id)));
  const total = Math.max(1, segments.length);
  const [centre, outer, inner, gap] = [110, 104, 80, 3.2];
  const point = (radius: number, angle: number) => `${(centre + radius * Math.cos((angle * Math.PI) / 180)).toFixed(2)} ${(centre + radius * Math.sin((angle * Math.PI) / 180)).toFixed(2)}`;
  const sweep = 360 / total;
  return (
    <div className="rp-ring">
      <svg viewBox="0 0 220 220" role="img" aria-label={summary}>
        <defs>
          <pattern id="rp-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill="var(--white)" />
            <rect width="2.4" height="5" fill="var(--danger)" />
          </pattern>
          <pattern id="rp-dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="var(--white)" />
            <circle cx="2.5" cy="2.5" r="1" fill="var(--text-muted)" />
          </pattern>
        </defs>
        {segments.map((entry, index) => {
          const start = -90 + index * sweep + gap / 2;
          const end = -90 + (index + 1) * sweep - gap / 2;
          const large = end - start > 180 ? 1 : 0;
          return (
            <path
              key={entry.id}
              className={`rp-seg rp-seg--${SEG[entry.status]}`}
              d={`M ${point(outer, start)} A ${outer} ${outer} 0 ${large} 1 ${point(outer, end)} L ${point(inner, end)} A ${inner} ${inner} 0 ${large} 0 ${point(inner, start)} Z`}
            />
          );
        })}
      </svg>
      <div className="rp-ring-text">
        <span className="rp-ring-score">{score === null ? "n/a" : score}</span>
        {score === null ? null : <span className="rp-ring-of">out of 100</span>}
        <span className="rp-ring-band" style={{ color: scoreColour(score) }}>
          {band}
        </span>
      </div>
    </div>
  );
}

function Tile({ value, label, note, tone }: { value: number; label: string; note: string; tone: string }) {
  return (
    <div className="rp-tile" data-tile={label}>
      <b className={`rp-tone-${tone}`}>{value}</b>
      <strong>{label}</strong>
      <span>{note}</span>
    </div>
  );
}

export function Summary({
  domains,
  counts,
  score,
  band,
  lead,
  days,
}: {
  domains: Domain[];
  counts: Record<Status, number>;
  score: number | null;
  band: string;
  lead: string;
  days: number;
}) {
  const confirm = counts.UNCLEAR + counts.NOT_ASSESSABLE;
  const clear = counts.GAP + counts.PASS;
  const order: Status[] = ["GAP", "PASS", "UNCLEAR", "NOT_ASSESSABLE", "INFO"];
  const summary = `Score ${score ?? "not available"} out of 100, ${band}. ${order.map((status) => `${counts[status]} ${STATUS_NAME[status]}`).join(", ")}.`;
  return (
    <section className="rp-card rp-summary" aria-label="Results">
      <div className="rp-ringbox">
        <Ring domains={domains} score={score} band={band} summary={summary} />
        <ul className="rp-key" aria-label="Results by type">
          {order.map((status) => (
            <li key={status} data-count={status}>
              <i className={`rp-sw rp-sw--${SEG[status]}`} aria-hidden="true" />
              {STATUS_NAME[status]} <b>{counts[status]}</b>
            </li>
          ))}
        </ul>
        <p className="rp-cap">Each segment is one requirement, grouped by domain.</p>
      </div>
      <div className="rp-verdict">
        <div className="rp-band">
          <b style={{ color: scoreColour(score) }}>{band}</b>
          {score === null ? null : <span>{score}/100</span>}
        </div>
        <p className="rp-lead">{lead}</p>
        <p className="rp-fine">
          {score === null
            ? "Nothing on the website gave a clear result yet, so there is no score."
            : `The score comes from the ${clear} ${clear === 1 ? "check" : "checks"} with a clear result (gap or ready). The ${confirm} we couldn't settle ${confirm === 1 ? "is" : "are"} left out until someone checks ${confirm === 1 ? "it" : "them"}.`}
        </p>
        <div className="rp-tiles">
          <Tile value={counts.GAP} label="Action required" note="Requirements the Act or Rules set that aren't met on the website yet." tone="gap" />
          <Tile value={confirm} label="Needs your confirmation" note="Not evident on the website, or dependent on internal processes. Please confirm." tone="mute" />
          <Tile value={counts.PASS} label="Met" note="Requirements in place on the website. Keep them that way." tone="ok" />
          <Tile value={days} label="Days left" note={`Until the DPDP Rules obligations checked here apply, on ${RULES_FROM_TEXT}.`} tone="ink" />
        </div>
      </div>
      <div className="rp-defs">
        {order.map((status) => (
          <div key={status}>
            <i className={`rp-sw rp-sw--${SEG[status]}`} aria-hidden="true" />
            <span>
              <strong>{STATUS_NAME[status]}:</strong> {RESULT_MEANING[status]}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Counts({ domain }: { domain: Domain }) {
  const { gap, met, check, info } = domain.counts;
  return (
    <span className="rp-counts">
      {gap ? <span className="rp-tone-gap">{gap === 1 ? "1 gap" : `${gap} gaps`}</span> : null}
      {met ? <span className="rp-tone-ok">{met} ready</span> : null}
      {check ? <span>{check} to check</span> : null}
      {info ? <span className="rp-tone-info">{info} for information</span> : null}
    </span>
  );
}

function DomainScore({ domain }: { domain: Domain }) {
  if (domain.mode === "score" && domain.score !== null) {
    const value = Math.round(domain.score);
    return (
      <span className="rp-score">
        <span className="rp-bar" role="img" aria-label={`${value} out of 100`}>
          <i style={{ width: `${value}%` }} />
        </span>
        <b>{value}</b>
      </span>
    );
  }
  return <span className="rp-score">{{ na: "Not applicable", unscored: "Not scored", reported: "Reported only", score: "Not scored" }[domain.mode]}</span>;
}

export function Index({ domains, counts }: { domains: Domain[]; counts: Record<Status, number> }) {
  const open = counts.UNCLEAR + counts.NOT_ASSESSABLE;
  const sections = [
    { id: "found", label: "What we found", show: true },
    { id: "change", label: "Change since last scan", show: true },
    { id: "plan-gaps", label: `Action required (${counts.GAP})`, show: counts.GAP > 0 },
    { id: "plan-confirm", label: `Needs your confirmation (${open})`, show: open > 0 },
    { id: "plan-met", label: `Met (${counts.PASS})`, show: counts.PASS > 0 },
    { id: "detail", label: "Trackers and third parties", show: true },
    { id: "about", label: "About this assessment", show: true },
  ].filter((section) => section.show);
  return (
    <nav className="rp-index no-print" aria-labelledby="rp-index-title">
      <div className="rp-index-in">
        <span id="rp-index-title" className="rp-index-title">
          Jump to
        </span>
        <span className="rp-index-group">Domains</span>
        <ul>
          {domains.map((domain) => (
            <li key={domain.key}>
              <a href={`#domain-${domain.key}`}>{domain.name}</a>
            </li>
          ))}
        </ul>
        <span className="rp-index-group">Report</span>
        <ul>
          {sections.map((section) => (
            <li key={section.id} data-for={section.id}>
              <a href={`#${section.id}`}>{section.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export function Scorecard({ domains }: { domains: Domain[] }) {
  return (
    <section className="rp-card" aria-labelledby="scorecard">
      <header>
        <h2 id="scorecard" className="rp-h2">
          Domain-by-domain Scorecard
        </h2>
        <p className="rp-sub">High-priority items carry more weight in a domain&apos;s score. Domains with nothing assessable are marked Not scored.</p>
      </header>
      {domains.map((domain) => (
        <section key={domain.key} id={`domain-${domain.key}`} className="rp-domain" data-domain={domain.key} aria-label={domain.name}>
          <div className="rp-domain-head">
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <h3>{domain.name}</h3>
              <Counts domain={domain} />
            </div>
            <DomainScore domain={domain} />
          </div>
          <p className="rp-sub" style={{ font: "400 14px/22px var(--font-sans)" }}>
            {domain.note}
            {domain.mode === "na"
              ? domain.key === "consent_trackers"
                ? " Not applicable: no tracking was seen before consent, so this area is left out of the score."
                : " Not applicable: this area is left out of the score."
              : ""}
          </p>
          <ul className="rp-checks">
            {domain.entries.map((entry) => (
              <li key={entry.id} data-control-row={entry.id}>
                <span>{entry.title}</span>
                <Badge status={entry.status} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

export function FoundOnSite({ found }: { found: Found[] }) {
  const icon: Record<Found["tone"], IconName> = { ok: "ok", none: "none", unknown: "unclear" };
  return (
    <section className="rp-card" aria-labelledby="found">
      <header>
        <h2 id="found" className="rp-h2">
          What we found on the website
        </h2>
        <p className="rp-sub">What a first-time visitor saw on each of the three visits.</p>
      </header>
      <ul className="rp-found">
        {found.map((item) => (
          <li key={item.key} data-found={item.key}>
            <Icon name={icon[item.tone]} size={18} />
            <strong>{item.title}</strong>
            <b>{item.value}</b>
            <small>{item.note}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Delta({ title, from, to, lower = false }: { title: string; from: number | null; to: number | null; lower?: boolean }) {
  const moved = from !== null && to !== null ? to - from : 0;
  const text = from === null || to === null ? "No comparison" : moved === 0 ? "No change" : `${moved > 0 ? "+" : "−"}${Math.abs(moved)}`;
  const good = lower ? moved < 0 : moved > 0;
  return (
    <div>
      <strong>{title}</strong>
      <span>
        {from ?? "n/a"} → <em>{to ?? "n/a"}</em> <span className={moved === 0 ? undefined : good ? "rp-tone-ok" : "rp-tone-gap"}>— {text}</span>
      </span>
    </div>
  );
}

const day = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: process.env.APP_TIMEZONE ?? "Asia/Kolkata", day: "numeric", month: "short" }).format(new Date(iso));

export function ChangeSince({
  change,
  history,
  scanHref,
}: {
  change: Change;
  history: { at: string; score: number; current: boolean }[];
  scanHref: string;
}) {
  const list = (entries: Entry[], none: string) =>
    entries.length ? (
      <ul>
        {entries.map((entry) => (
          <li key={entry.id} data-changed={entry.id}>
            {entry.title}
          </li>
        ))}
      </ul>
    ) : (
      <p>{none}</p>
    );
  return (
    <section className="rp-card" aria-labelledby="change">
      <header>
        <h2 id="change" className="rp-h2">
          Change since last assessment
        </h2>
      </header>
      <div className="rp-change">
        <p className="rp-sub" style={{ font: "400 14px/22px var(--font-sans)" }} data-compare-score>
          Compared with the scan from{" "}
          <Link href={scanHref} className="link-action" style={{ minHeight: 0, display: "inline" }}>
            {when(change.at)}
          </Link>
          .
        </p>
        <div className="rp-deltas">
          <Delta title="Score" from={change.score[0]} to={change.score[1]} />
          <Delta title="Action required" from={change.gaps[0]} to={change.gaps[1]} lower />
          <Delta title="Met" from={change.met[0]} to={change.met[1]} />
        </div>
        <div className="rp-moves">
          <div>
            <h4>Now ready ({change.nowReady.length})</h4>
            {list(change.nowReady, "No check changed between a gap and ready.")}
          </div>
          <div>
            <h4>New gaps ({change.newGaps.length})</h4>
            {list(change.newGaps, "No check changed between a gap and ready.")}
          </div>
        </div>
        {history.length > 1 ? (
          <div>
            <h4 className="rp-sub" style={{ margin: "0 0 4px", fontWeight: 700 }}>
              Score over time
            </h4>
            <ul className="rp-history" aria-label="Score over time">
              {history.map((point) => (
                <li key={point.at} data-current={point.current || undefined}>
                  <span>{Math.round(point.score)}</span>
                  <i style={{ height: `${Math.max(4, point.score * 0.64)}px` }} />
                  {point.current ? "This scan" : day(point.at)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Evidence({ scanId, item }: { scanId: string; item: EvidenceRef }) {
  const text =
    item.kind === "absence"
      ? `Searched for ${item.searched_for?.map((term) => `“${term}”`).join(", ") || "it"}${item.scope ? ` in ${item.scope}` : ""}: no match.`
      : (item.excerpt ?? "");
  return (
    <li style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <span style={{ font: "400 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>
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

const FOUND_LABEL: Record<Status, string> = {
  GAP: "What we found",
  PASS: "What we found",
  UNCLEAR: "Why we couldn't tell",
  NOT_ASSESSABLE: "Why it wasn't assessed",
  INFO: "What we found",
};

function PlanItem({ entry, number, view, law, attestation }: { entry: Entry; number: number; view: ReportView; law: Map<string, LawExcerpt>; attestation?: boolean }) {
  const { control, result, status } = entry;
  const open = status === "GAP" || status === "UNCLEAR" || status === "NOT_ASSESSABLE";
  const refs = control?.references ?? [];
  const excerpts = refs.map((ref) => law.get(ref)).filter((excerpt): excerpt is LawExcerpt => Boolean(excerpt?.text));
  const rows: [string, ReactNode][] = [[FOUND_LABEL[status], result.summary]];
  if (open && control?.fix) rows.push([status === "GAP" ? "What to do" : "If it's missing", control.fix]);
  if (status === "NOT_ASSESSABLE" && control?.manual_review_note && control.manual_review_note !== result.summary) rows.push(["Check by hand", control.manual_review_note]);
  if (control?.why) rows.push(["Why it matters", control.why]);
  if (refs.length)
    rows.push([
      "The law",
      <span key="refs">
        {refs.map((ref) => (
          <span key={ref} className="rp-ref" title={law.get(ref)?.heading ?? ref}>
            {shortRef(ref)}
          </span>
        ))}
      </span>,
    ]);
  return (
    <article className="rp-item" data-control={entry.id} data-status={status}>
      <div className="rp-item-head">
        <span>
          {status === "GAP" ? <span className="rp-num">{number}</span> : <span className={status === "PASS" ? "rp-tone-ok" : "rp-tone-mute"}><Icon name={BADGE[status].icon} size={22} /></span>}
        </span>
        <h4>{entry.title}</h4>
        <div className="rp-meta">
          <code>{entry.id}</code>
          {status !== "PASS" ? <span className={`rp-chip${entry.severity === "high" ? " rp-chip--high" : ""}`}>{SEVERITY_NAME[entry.severity]}</span> : null}
          <span>{domainName(entry.domain)}</span>
        </div>
      </div>
      <dl className="rp-rows">
        {rows.map(([term, detail]) => (
          <div key={term} style={{ display: "contents" }}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
      {attestation && isAttestable(status) ? <AttestBox controlId={entry.id} points={controlPoints(view, entry.id)} /> : null}
      {excerpts.length || result.evidence.length ? (
        <details className="rp-more no-print">
          <summary>Evidence and the text of the law</summary>
          <div>
            {excerpts.map((excerpt) => (
              <details key={excerpt.ref} className="dp-law">
                <summary>
                  {excerpt.ref}
                  {excerpt.heading ? `: ${excerpt.heading}` : ""}
                </summary>
                <p>{excerpt.text}</p>
              </details>
            ))}
            {result.evidence.length ? (
              <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.evidence.slice(0, 12).map((item, index) => (
                  <Evidence key={index} scanId={view.report.scan_id} item={item} />
                ))}
              </ul>
            ) : null}
            {control ? (
              <p className="rp-sub">
                Confidence {result.confidence} · applies from {control.in_force_from}
              </p>
            ) : null}
          </div>
        </details>
      ) : null}
    </article>
  );
}

export function ActionPlan({ entries, view, law, attestation }: { entries: Entry[]; view: ReportView; law: Map<string, LawExcerpt>; attestation?: boolean }) {
  const gaps = entries.filter((entry) => entry.status === "GAP").sort(bySeverity);
  const confirm = entries.filter((entry) => entry.status === "UNCLEAR" || entry.status === "NOT_ASSESSABLE").sort(bySeverity);
  const met = entries.filter((entry) => entry.status === "PASS").sort(bySeverity);
  const group = (id: string, title: string, items: Entry[], numbered = false) =>
    items.length ? (
      <>
        <h3 id={id}>
          {title} ({items.length})
        </h3>
        <div className="rp-items" aria-labelledby={id}>
          {items.map((entry, index) => (
            <PlanItem key={entry.id} entry={entry} number={numbered ? index + 1 : 0} view={view} law={law} attestation={attestation} />
          ))}
        </div>
      </>
    ) : null;
  return (
    <section className="rp-plan" aria-labelledby="plan">
      <h2 id="plan">Your action plan</h2>
      {gaps.length === 0 ? <p className="rp-sub">Nothing needs action. Keep the checks below in place.</p> : null}
      {group("plan-gaps", "Action required", gaps, true)}
      {attestation && confirm.length ? <AttestedScore always /> : null}
      {group("plan-confirm", "Needs your confirmation", confirm)}
      {group("plan-met", "Met", met)}
    </section>
  );
}

export function About({ view, declared }: { view: ReportView; declared: string | null }) {
  const notice = noticePage(view);
  const contact = contactPage(view);
  const from = view.report.scan_location === "IN" ? "India" : view.report.scan_location;
  return (
    <footer id="about" className="rp-about" aria-label="About this assessment">
      <div>
        <h2>About this assessment</h2>
        <p>We visited the site three times as a first-time visitor: ignoring the cookie banner, accepting it, and rejecting it. Then we read the pages below.</p>
      </div>
      {notice || contact ? (
        <div>
          <h2>Pages we read</h2>
          {notice ? (
            <p>
              Privacy notice: <a href={notice} target="_blank" rel="noopener noreferrer">{notice}</a>
            </p>
          ) : null}
          {contact ? (
            <p>
              Contact page: <a href={contact} target="_blank" rel="noopener noreferrer">{contact}</a>
            </p>
          ) : null}
        </div>
      ) : null}
      <div>
        <h2>Scan details</h2>
        <p>
          Visited from {from}, as a visitor there would see it.{declared ? ` ${declared} (answered when starting the scan).` : ""}
        </p>
        <p>After you make changes, scan again to see your new results.</p>
      </div>
    </footer>
  );
}

export { Icon };
