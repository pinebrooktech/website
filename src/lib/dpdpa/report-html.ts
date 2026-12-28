import { DPDPA_INBOX } from "@/lib/services/inbox";
import { bandLabel } from "./band";
import { findings, formatLongDate, plural, priorityOrder, type Finding } from "./format";
import { assessmentDate, checkCopy, type Contact, DOMAIN, plainFinding, reportId, shortFinding } from "./report-copy";
import type { EvidenceRef, ReportView, ScanSummary, Severity, Status, TrackerGrid } from "./types";

export type ReportData = { view: ReportView; grid: TrackerGrid | null; history: ScanSummary[]; contact: Contact; now: Date; fontCss: string };
export type Edition = "gap" | "full" | "flyer";

const DEADLINE = "2027-05-13";
const INK = "#0B1730";
const BODY = "#2B3752";
const QUIET = "#4A5568";
const RULE = "#D5DCE8";
const SERIF = "'Source Serif 4', Georgia, serif";
const PANEL = `background:#F3F6FB;border:1px solid ${RULE};border-radius:10px`;

const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const join = <T>(items: readonly T[], each: (item: T, index: number) => string) => items.map(each).join("");
const chunk = <T>(items: readonly T[], first: number, rest = first) => {
  const out: T[][] = items.length ? [items.slice(0, first)] : [];
  for (let at = first; at < items.length; at += rest) out.push(items.slice(at, at + rest));
  return out;
};
const clamp = (lines: number) => `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${lines};overflow:hidden`;
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const many = (n: number, word: string) => `${n} ${plural(n, word).replace(/^\d+\s+/, "")}`;
const shortDate = (iso: string | number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));
const dayMonth = (iso: string | number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso));
const dayOf = (scan: { scan_id: string; scanned_at: string }) => `${assessmentDate(scan.scan_id, scan.scanned_at)}T00:00:00Z`;
const law = (references: string[]) => references.map((r) => r.replace(/^DPDP (Act|Rules),?\s*(2023|2025)?\s*/, "")).join(", ");
function copyOf(f: Finding) {
  const copy = checkCopy(f.control.id, f.control.title);
  if (f.control.id !== "N-05" || f.result.status !== "GAP") return copy;
  const consent = /withdraw consent|consent withdrawal/.test(f.result.summary);
  const rights = /exercise Data Principal rights|exercising rights/.test(f.result.summary);
  const board = /Data Protection Board/.test(f.result.summary);
  if ([consent, rights, board].every((part) => part === consent)) return copy;
  const channels = listed([consent ? "withdrawing consent" : "", rights ? "rights requests" : ""].filter(Boolean));
  return {
    ...copy,
    title: `Notice explains how to ${listed([consent ? "withdraw consent" : "", rights ? "use rights" : "", board ? "complain to the Board" : ""].filter(Boolean))}`,
    action: `Explain how users can ${listed([consent ? "withdraw consent" : "", rights ? "use their rights" : "", board ? "complain to the Data Protection Board" : ""].filter(Boolean))}`,
    todo: `Add a short section that ${[channels ? `gives a channel (email, form or account setting) for ${channels}` : "", board ? "tells users they can complain to the Data Protection Board of India" : ""].filter(Boolean).join(", and ")}.`,
  };
}
const title = (f: Finding) => copyOf(f).title;
const found = (f: Finding) =>
  shortFinding(plainFinding(f.result.summary))
    .replace(/\(s\)/g, "s")
    .replace(/across scenarios/g, "across the visits")
    .replace(/\s*\(\d+ more in the full list\)/g, "")
    .replace(/; and \d+ more\.$/, f.control.id === "C-01" ? "; and others on the site evidence page." : "$&")
    .replace(/(without any detectable consent banner): .*$/, "$1. The site evidence page lists them.");
const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

const ICONS = {
  ok: ["#137A3F", '<path d="M4.6 8.4l2.3 2.3 4.6-5"/>'],
  bad: ["#B3261E", '<path d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2"/>'],
  alert: ["#B3261E", '<path d="M8 4v4.8M8 11.6v.1"/>'],
  open: ["#A85A00", '<path d="M6.1 6.3a1.9 1.9 0 1 1 2.7 1.7c-.6.3-.8.6-.8 1.1M8 11.7v.1"/>'],
  ask: ["#A85A00", '<path d="M4.8 8v.1M8 8v.1M11.2 8v.1"/>'],
  info: ["#4338A0", '<path d="M8 7.4v4.2M8 4.6v.1"/>'],
  none: ["#7A869B", '<path d="M5 8h6"/>'],
} as const;
type Icon = keyof typeof ICONS;
const icon = (name: Icon, label = "", size = 16) =>
  `<svg ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} width="${size}" height="${size}" viewBox="0 0 16 16" style="flex:none;vertical-align:-3px"><circle cx="8" cy="8" r="8" fill="${ICONS[name][0]}"/><g fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name][1]}</g></svg>`;
const beside = (name: Icon, text: string, label = "") => `${icon(name, label, 14)}<span style="margin-left:5px">${text}</span>`;
const keyed = (items: [Icon, string][]) =>
  `<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;color:${BODY}">${join(items, ([name, label]) => `<span style="display:inline-flex;align-items:center;gap:6px">${icon(name, "", 14)}${label}</span>`)}</div>`;
const level = (confidence: Finding["result"]["confidence"]) => {
  const filled = { low: 1, medium: 2, high: 3 }[confidence];
  return `<span style="white-space:nowrap"><svg aria-hidden="true" width="14" height="12" viewBox="0 0 14 12" style="vertical-align:-1px;margin-right:5px">${join([4, 8, 12], (height, i) => `<rect x="${i * 5}" y="${12 - height}" width="4" height="${height}" rx="1" fill="${i < filled ? "#1B3A6B" : "#D5DCE8"}"/>`)}</svg>${cap(confidence)}</span>`;
};
const LOOK: Record<Status, { label: string; fill: string; icon: Icon }> = {
  PASS: { label: "Met", fill: "#5CD08A", icon: "ok" },
  GAP: { label: "Action required", fill: "#FF8A8A", icon: "bad" },
  UNCLEAR: { label: "Not evident on website", fill: "#FFB454", icon: "open" },
  NOT_ASSESSABLE: { label: "Needs your confirmation", fill: "#FFB454", icon: "ask" },
  INFO: { label: "Observation", fill: "#A9A3F5", icon: "info" },
};
const PRIORITY_CHIP: Record<Severity, string> = { high: "background:#FBE4E2;color:#8F1D17", medium: "background:#E9EDF4;color:#2B3752", low: "background:#E9EDF4;color:#2B3752" };
const SEVERITIES: Severity[] = ["high", "medium", "low"];
const PHASES = [41, 43, 31, 28];
const penalty = (f: Finding) => (checkCopy(f.control.id, f.control.title).recommendation ? 0 : f.control.references.some((r) => /\bs\.9\(/.test(r) && r.includes("Act")) ? 200 : 50);
const comesFirst = (f: Finding) => f.control.severity === "high" || penalty(f) > 50;
const range = (from: number, to: number) => (from === to ? `${from}` : `${from}–${to}`);
const PROOF: Partial<Record<EvidenceRef["kind"], string>> = { request: "network log", har: "network log", cookie: "cookies", text_quote: "notice text", dom_excerpt: "page code", screenshot: "screenshot", declaration: "client declaration" };
const proof = (f: Finding) => [...new Set(f.result.evidence.map((e) => (e.kind === "absence" ? `searched ${(e.scope ?? "the page").replace("DOM", "code")}` : PROOF[e.kind] ?? e.kind)))].join(", ");
const pack = (rows: { html: string; height: number }[], limit: number) => {
  const parts: string[] = [];
  let used = 0;
  for (const { html, height } of rows) {
    if (!parts.length || used + height > limit) {
      parts.push("");
      used = 0;
    }
    parts[parts.length - 1] += html;
    used += height;
  }
  return parts;
};
const company = (vendor: string) => vendor.split(/[ /]/)[0];
function tools(grid: TrackerGrid | null): TrackerGrid | null {
  if (!grid) return null;
  const visits = ["S1", "S2", "S3"] as const;
  const covered = (row: TrackerGrid["rows"][number]) =>
    visits.some((v) => row.cells[v]?.seen) &&
    visits.every((v) => !row.cells[v]?.seen || (!row.cells[v].requests && grid.rows.some((other) => other !== row && company(other.vendor) === company(row.vendor) && other.cells[v]?.requests)));
  return { ...grid, rows: grid.rows.filter((row) => !covered(row)) };
}
const POINTS: Record<Severity, number> = { high: 3, medium: 2, low: 1 };
const ADS = ["advertising", "marketing"];
const adVendors = (grid: TrackerGrid | null) => grid?.rows.filter((r) => r.cells.S1?.seen && ADS.includes(r.category)).length ?? 0;
const asksParent = (f: Finding) => f.control.id === "K-01" && /\b(?:your|the) (?:child|kid|ward)\b/i.test(f.result.summary);
function reconciled(f: Finding, grid: TrackerGrid | null): Finding {
  const ads = adVendors(grid);
  const label = /\('([^']+)'\)/.exec(f.result.summary)?.[1];
  const summary = asksParent(f) && f.result.status === "GAP"
    ? `The form asks a parent for their child's details${label ? ` ('${label}')` : ""}. We saw no request for consent to use the child's data and no check that the person is the parent`
    : f.control.id === "K-02" && ads
      ? f.result.summary.replace(/\d+ advertising or marketing tracker\(s\) run/, `${many(ads, "advertising or marketing tool")} ${ads === 1 ? "runs" : "run"}`)
      : f.result.summary
          .replace(/(\d+) of them known trackers/, "$1 of them used by known tracking services")
          .replace(/\brecords page content and what visitors type/g, "can record page content and, unless masked, what visitors type")
          .replace("giving visitors a means of redressal; no written procedure was found", "so visitors have a route to complain. No written procedure was found. The Act asks for an effective mechanism, not a written procedure");
  const control = f.control.id === "G-02" ? { ...f.control, references: f.control.references.filter((r) => !r.includes("14(3)")) } : f.control;
  return { ...f, control, result: { ...f.result, summary } };
}
const PARENT_FORM = {
  action: "Get verified parental consent on the form that takes a child's details",
  why: "Consent must be verifiable even when the parent fills in the form (Rule 10).",
  todo: "Ask the parent for consent on this form and check they are an identifiable adult. A mobile OTP alone does not do that.",
};
const REPLAY = {
  action: "Hold back analytics, advertising and session replay tools until visitors agree, and check replay masking",
  todo: "Pause session replay first, and check that it masks what visitors type before it returns. Set up your tag manager or consent tool so analytics, advertising and session replay tags stay off until the visitor clicks Accept.",
};
const replayVendors = (grid: TrackerGrid | null) => grid?.rows.filter((r) => r.category === "session_replay" && r.cells.S1?.seen).map((r) => r.vendor) ?? [];
const adviceFor = (f: Finding, grid: TrackerGrid | null) => {
  const copy = copyOf(f);
  if (f.control.id === "C-01" && replayVendors(grid).length) return { ...copy, ...REPLAY };
  return asksParent(f) ? { ...copy, ...PARENT_FORM } : copy;
};
function working(view: ReportView, met: Finding[], gaps: Finding[]) {
  const sum = (items: Finding[], category: string) => items.filter((f) => f.control.category === category).reduce((points, f) => points + POINTS[f.control.severity], 0);
  const rows = Object.entries(view.category_weights)
    .map(([category, weight]) => ({ category, weight, met: sum(met, category), assessed: sum(met, category) + sum(gaps, category) }))
    .filter((row) => row.assessed);
  const unweighted = [...new Set([...met, ...gaps].map((f) => f.control.category))]
    .filter((category) => !view.category_weights[category])
    .map((category) => ({ category, met: sum(met, category), assessed: sum(met, category) + sum(gaps, category) }));
  const level = (100 * rows.reduce((total, row) => total + row.met / row.assessed, 0)) / rows.length;
  const weight = rows.reduce((total, row) => total + row.weight, 0);
  const adds = rows.map((row) => (100 * row.weight * row.met) / row.assessed / weight);
  return { rows, unweighted, level: Math.round(level), weight, adds, total: adds.reduce((x, y) => x + y, 0) };
}
const theRest = (count: number) => (count === 1 ? "the last one" : `the other ${count}`);
const quote = (f: Finding) => f.result.evidence.find((e) => e.kind === "text_quote" && e.excerpt && e.excerpt.length <= 180 && /^[A-Z].*[.!?]$/s.test(e.excerpt.trim()))?.excerpt?.trim();

function sighting(f: Finding) {
  const norm = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  const copy = checkCopy(f.control.id, f.control.title);
  const seen = (copy.hideFinding ? copy.issue : found(f) || copy.issue).replace(/; s\.8\(7\)\(a\) requires[^.]*\./, ".");
  const said = quote(f);
  return said && !norm(seen).includes(norm(said)) ? `${seen} The notice says: “${said}”` : seen;
}

function model({ view, grid: seen, history, now, contact, fontCss }: ReportData, brief: boolean) {
  const { report } = view;
  const grid = tools(seen);
  const all = findings(view).map((f) => reconciled(f, grid));
  const order = priorityOrder(view);
  const of = (...statuses: Status[]) => all.filter((f) => statuses.includes(f.result.status));
  const met = of("PASS");
  const gaps = of("GAP").sort((a, b) => Number(comesFirst(b)) - Number(comesFirst(a)) || order(a, b));
  const urgent = gaps.filter(comesFirst).length || gaps.length;
  const today = working(view, met, gaps);
  const next = working(view, [...met, ...gaps.slice(0, urgent)], gaps.slice(urgent));
  const checkable = report.overall_score !== null && Math.round(today.total) === report.overall_score;
  const span = Math.max(0, Date.parse(DEADLINE) - now.getTime());
  const phaseStart = (phase: number) => now.getTime() + (span * PHASES.slice(0, phase).reduce((a, b) => a + b, 0)) / 143;
  const open = of("UNCLEAR", "NOT_ASSESSABLE").sort(order);
  const info = of("INFO");
  const score = report.overall_score;
  const scannedOn = assessmentDate(report.scan_id, report.scanned_at);
  const earlier = history
    .filter((h) => h.scan_id !== report.scan_id && Date.parse(h.scanned_at) < Date.parse(report.scanned_at))
    .sort((a, b) => Date.parse(a.scanned_at) - Date.parse(b.scanned_at));
  return {
    view,
    brief,
    grid,
    contact,
    fontCss,
    all,
    met,
    gaps,
    urgent,
    working: { today, next, checkable },
    remaining: listed([urgent < gaps.length ? `${many(gaps.length - urgent, "gap")} still open` : "", open.length ? `${many(open.length, "check")} still untested` : ""].filter(Boolean)),
    projected: !brief && checkable && urgent < gaps.length ? Math.round(next.total) : null,
    phaseStart,
    exposure: Math.max(0, ...gaps.map(penalty)),
    open,
    info,
    score,
    scored: met.length + gaps.length,
    band: score === null ? "Not assessable" : bandLabel(view.band, score),
    site: view.site,
    id: reportId(report.scan_id),
    scannedOn,
    scanned: shortDate(dayOf(report)),
    today: shortDate(now.getTime()),
    now,
    days: Math.max(0, Math.ceil((Date.parse(DEADLINE) - now.getTime()) / 86_400_000)),
    deadline: formatLongDate(DEADLINE),
    vendors: grid?.rows.length ?? 0,
    banner: grid?.banner_found ?? null,
    earlier,
    previous: earlier.at(-1) ?? null,
  };
}
type Model = ReturnType<typeof model>;

const bandColour = (band: string) => (band === "Low Compliance" ? "#FF8A8A" : band === "Partially Compliant" ? "#FFB454" : band === "Not assessable" ? "#D3DEF2" : "#5CD08A");

function ring(m: Model, size: number, gapColour: string) {
  const step = 360 / Math.max(1, m.all.length);
  const point = (angle: number, radius: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return `${(150 + radius * Math.cos(rad)).toFixed(2)} ${(150 + radius * Math.sin(rad)).toFixed(2)}`;
  };
  const arcs = join(m.all, (f, i) => {
    const from = i * step + 1;
    const to = (i + 1) * step - 1;
    return `<path d="M${point(from, 136)}A136 136 0 0 1 ${point(to, 136)}L${point(to, 104)}A104 104 0 0 0 ${point(from, 104)}Z" fill="${LOOK[f.result.status].fill}" stroke="${gapColour}" stroke-width="0.5"/>`;
  });
  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" role="img" aria-label="${m.all.length} requirements: ${m.met.length} met, ${m.gaps.length} needing action, ${m.open.length} to confirm">${arcs}</svg>`;
}

const centred = (inner: string) => `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">${inner}</div>`;

function cover(m: Model, edition: Edition) {
  const stat = (value: number, colour: string, label: string) =>
    `<div style="border-top:1px solid #3A5384;padding-top:12px"><div style="font-weight:700;font-size:40px;line-height:1;color:${colour}">${value}</div><div style="font-size:14px;color:#D3DEF2;margin-top:6px">${label}</div></div>`;
  const fact = (label: string, value: string) => `<div><div style="font-size:12px;letter-spacing:.12em;color:#8DB8FF;font-weight:600">${label}</div>${esc(value)}</div>`;
  const note = `<div style="margin-top:6px">${edition === "full" ? "Contents and document control: page 02" : "Next step and contact: page 05"}</div>`;
  return `<section class="page" style="background:${INK};color:#FFFFFF;padding:64px">
<div style="display:flex;justify-content:space-between;font-size:12px;letter-spacing:.16em;font-weight:600;color:#8DB8FF"><span>WEBSITE COMPLIANCE ASSESSMENT</span><span>DPDP ACT · INDIA</span></div>
<div style="width:56px;height:4px;background:#5BB4FF;margin-top:18px"></div>
<div style="margin-top:72px;font-size:18px;font-weight:500;color:#8DB8FF">${esc(m.site)}</div>
<h1 style="margin:14px 0 0;font-family:${SERIF};font-weight:600;font-size:56px;line-height:1.06;letter-spacing:-.01em;text-wrap:balance">${edition === "gap" ? "DPDP Website Gap Report" : "DPDP Website Compliance Assessment"}</h1>
<p style="margin:22px 0 0;font-size:18px;line-height:1.55;color:#D3DEF2;max-width:560px">Where the website stands against India’s Digital Personal Data Protection Act and Rules: ${edition === "gap" ? `the score and what needs action before ${m.deadline}` : `the score, the evidence, the open questions and a path to ${m.deadline}`}.</p>
<div style="position:absolute;left:64px;top:500px;width:330px;height:330px">${ring(m, 330, INK)}${centred(`<div style="font-weight:700;font-size:88px;line-height:1">${m.score ?? "–"}</div><div style="font-size:13px;color:#C2CFE6;margin-top:6px">out of 100</div><div style="font-size:14px;font-weight:600;color:${bandColour(m.band)};margin-top:4px">${esc(m.band)}</div>`)}</div>
<div style="position:absolute;left:440px;top:500px;width:290px;display:flex;flex-direction:column;gap:${m.gaps.length ? 12 : 22}px">
${stat(m.met.length, "#5CD08A", m.gaps.length ? "requirements met" : "requirements met, 0 needing action")}
${m.gaps.length ? stat(m.gaps.length, "#FF8A8A", "requirements needing action") : ""}
${stat(m.open.length, "#FFB454", "checks awaiting confirmation")}
${stat(m.days, "#8DB8FF", `days to ${m.deadline}, when the DPDP Rules obligations assessed here apply`)}
</div>
<div style="position:absolute;left:64px;right:64px;bottom:56px;border-top:1px solid #3A5384;padding-top:18px">
<div style="display:flex;gap:32px;font-size:13px;line-height:1.5;color:#D3DEF2">${fact("SCAN DATE", m.scanned)}${fact("REPORT DATE", m.today)}${fact("PREPARED FOR", m.site)}${edition === "gap" ? fact("PREPARED BY", "PineBrook Technologies") : ""}</div>
<div style="font-size:12px;line-height:1.5;color:#AFC0DD;margin-top:16px">Reflects information publicly visible on the website at the time of the assessment. Not legal advice or a certification of compliance. Report ID ${esc(m.id)}.</div>
<div style="font-size:12px;line-height:1.5;color:#AFC0DD">${note}</div>
</div></section>`;
}

type Sheet = { eyebrow: string; heading: string; body: string; entry?: [string, string] };

function sheet(m: Model, s: Sheet, page: number) {
  return `<section class="page" style="padding:40px 64px 0">
<div style="display:flex;justify-content:space-between;font-size:12px;color:#5B6678;border-bottom:1px solid ${RULE};padding-bottom:10px"><span>DPDP Website Compliance Assessment</span><span>${esc(m.site)}</span></div>
<div style="margin-top:30px;font-size:12px;letter-spacing:.16em;font-weight:700;color:#1A5FD0">${s.eyebrow}</div>
<h1 style="margin:10px 0 0;font-family:${SERIF};font-weight:600;font-size:28px;line-height:1.18;letter-spacing:-.01em;color:${INK};text-wrap:balance">${esc(s.heading)}</h1>
${s.body}
<div style="position:absolute;left:64px;right:64px;bottom:36px;display:flex;justify-content:space-between;font-size:12px;color:#5B6678;border-top:1px solid ${RULE};padding-top:10px"><span>Scan of ${m.scanned} · Not legal advice or a certification of compliance</span><span style="font-weight:600;color:${INK}">${String(page).padStart(2, "0")}</span></div></section>`;
}

const h2 = (text: string, top = 20) => `<h2 style="margin:${top}px 0 0;font-weight:600;font-size:17px;color:${INK}">${text}</h2>`;
const lead = (text: string) => `<p style="margin:14px 0 0;font-size:14px;line-height:1.6;color:${BODY};text-wrap:pretty">${text}</p>`;
const source = (text: string) => `<div style="margin-top:8px;font-size:12px;line-height:1.5;color:${QUIET}">${text}</div>`;
const table = (head: [string, number][], rows: string) =>
  `<table class="t" style="margin-top:10px"><thead><tr>${join(head, ([label, width]) => `<th scope="col" style="width:${width}%">${label}</th>`)}</tr></thead><tbody>${rows}</tbody></table>`;
const chip = (severity: Severity) => `<span style="${PRIORITY_CHIP[severity]};font-weight:700;border-radius:10px;padding:2px 8px">${cap(severity)}</span>`;

function contents(m: Model, sheets: Sheet[]): Sheet {
  const row = (page: number, name: string, about: string) =>
    `<div style="display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:3px 0;border-bottom:1px solid ${RULE};align-items:center"><div style="font-weight:700;font-size:16px;color:#1A5FD0">${String(page).padStart(2, "0")}</div><div><div style="font-size:15px;font-weight:600;color:${INK}">${name}</div><div style="font-size:12.5px;line-height:1.4;color:${QUIET}">${esc(about)}</div></div></div>`;
  const rows = [row(1, "Cover", "Score, scan dates and days left"), row(2, "Contents and document control", "This page")];
  sheets.forEach((s, i) => {
    if (s.entry) rows.push(row(i + 3, s.entry[0], s.entry[1]));
  });
  const control = (label: string, value: string) =>
    `<div style="display:grid;grid-template-columns:180px minmax(0,1fr);gap:14px;padding:3px 0;border-bottom:1px solid ${RULE};align-items:center;font-size:12.5px"><div style="color:${QUIET}">${label}</div><div style="font-weight:600">${esc(value)}</div></div>`;
  const scans = m.earlier.length + 1;
  return {
    eyebrow: "CONTENTS AND DOCUMENT CONTROL",
    heading: "Contents",
    body: `<div style="margin-top:20px;border-top:2px solid ${INK}">${rows.join("")}</div>${h2("Document control", 18)}<div style="margin-top:10px;border-top:2px solid ${INK}">${control("Document", "DPDP Website Compliance Assessment")}${control("Site assessed", m.site)}${control("Report ID", m.id)}${control("Scans on record", scans === 1 ? `One, on ${m.scanned}` : `${scans}, from ${shortDate(dayOf(m.earlier[0]))} to ${m.scanned}`)}${control("Report date", m.today)}${control("Prepared by", "PineBrook Technologies")}</div>`,
  };
}

function headline(m: Model) {
  if (m.gaps.length) return `${many(m.gaps.length, "requirement")} ${m.gaps.length === 1 ? "needs" : "need"} action before ${m.deadline}.`;
  if (m.score === null) return `This site could not be scored. ${many(m.open.length, "check")} still to confirm.`;
  return m.open.length ? `${cap(m.band.toLowerCase())} on everything we could assess. ${many(m.open.length, "check")} still to confirm.` : `${cap(m.band.toLowerCase())} on every check we scored.`;
}

function points(m: Model): [string, string, Finding[]?][] {
  const inArea = (...areas: string[]) => m.gaps.filter((f) => areas.includes(f.control.category));
  const titles = (items: Finding[]) => `Not met: ${items.slice(0, 3).map(title).join("; ")}${items.length > 3 ? `; and ${items.length - 3} more` : ""}.`;
  const consent = inArea("consent_trackers");
  const children = inArea("children");
  const notice = inArea("notice");
  const rights = inArea("rights", "contact_grievance");
  const kept = notice.length ? inArea("retention") : [];
  const covered = new Set([...consent, ...children, ...notice, ...rights, ...kept]);
  const other = m.gaps.filter((f) => !covered.has(f));
  const early = m.grid?.rows.filter((r) => r.cells.S1?.seen) ?? [];
  const tracked = consent.some((f) => f.control.id === "C-01") && early.length > 0;
  const perfect = Object.entries(m.view.report.category_scores).filter(([, score]) => score === 100).map(([key]) => DOMAIN[key]?.name ?? key);
  const declared = m.met.some((f) => f.control.category === "children") && m.view.report.children_data === "no";
  const first = m.earlier[0];
  const high = m.open.filter((f) => f.control.severity === "high").length;
  const out: [string, string, Finding[]?][] = [];
  if (tracked) out.push(["Tracking starts before visitors agree", `${many(early.length, "tracking tool")} loaded before any choice was made${m.banner === false ? ", and no consent banner was seen" : ""}.`, consent]);
  else if (consent.length) out.push(["Consent controls need work", titles(consent), consent]);
  const replay = replayVendors(m.grid);
  if (replay.length) out.push(["Session replay loads before visitors agree", `${listed(replay)} can record page content and, unless masked, what visitors type.${children.some(asksParent) ? ` A form on the homepage asks for a child’s details${m.brief ? "" : ", so check masking first"}.` : ""}`, consent]);
  if (children.length) out.push(["Children’s data needs urgent attention", `${titles(children)} The Act requires verifiable parental consent and, unless exempt, bars tracking and targeted ads at children.`, children]);
  if (!m.view.discovered_pages.policy && m.open.some((f) => f.control.id === "N-01")) out.push(["No privacy notice was found", "The scan could not find a privacy notice, so the notice checks could not be tested."]);
  if (notice.length) out.push(["The privacy notice is incomplete", `${titles(notice)}${kept.length ? " It also keeps personal data without giving a legal reason." : ""}`, [...notice, ...kept]]);
  if (rights.length) out.push(["Rights and complaint handling have gaps", titles(rights), rights]);
  if (other.length) out.push(other.length === 1 ? [`${DOMAIN[other[0].control.category]?.name ?? "One other area"} needs attention`, found(other[0]), other] : [`${many(other.length, "other requirement")} to action`, titles(other), other]);
  if (!m.gaps.length) out.push(["The foundations are in place", perfect.length ? `${listed(perfect)} ${perfect.length === 1 ? "scores" : "each score"} 100. None of the scored checks needs action.` : "None of the scored checks needs action."]);
  out.push([m.score === null ? "There is not enough evidence for a score" : "The score is only as wide as the evidence", `${m.score === null ? `Only ${many(m.scored, "check")} gave a clear result, too few for an overall score.` : `It is calculated on checks with a clear result: ${m.scored} of ${m.all.length - m.info.length}.`} ${m.open.length ? `${many(m.open.length, "check")} ${m.open.length === 1 ? "is" : "are"} left out until confirmed, ${high} of them high priority.` : "No check is waiting to be confirmed."}`]);
  if (!tracked) out.push(m.vendors ? [`${many(m.vendors, "tracking tool")} loaded`, `${listed(m.grid!.rows.slice(0, 5).map((r) => r.vendor))}. The site evidence page shows what loaded on each visit.`] : ["No known tracking tool was seen", `${m.banner === false ? "No consent banner appeared either. " : ""}First-party analytics endpoints cannot be detected by this check.`]);
  if (first && m.score !== null && first.overall_score !== null) out.push([m.score === first.overall_score ? "The score has not moved" : "The score has changed", `${first.overall_score} on ${shortDate(dayOf(first))}, ${m.score} now.`]);
  if (declared) out.push(["Children’s data results rest on a declaration", "It was declared when the scan started that the site does not collect children’s data. If that changes, those checks need re-assessing."]);
  out.push(["Time to act is limited", `${m.days} days remain until the obligations assessed here apply.`]);
  return out.slice(0, 5);
}

function summary(m: Model): Sheet {
  const tile = (style: string, label: string, colour: string, value: string | number, note: string) =>
    `<div style="${style};border-radius:10px;padding:14px 16px"><div style="font-size:12px;letter-spacing:.08em;color:${colour};font-weight:600">${label}</div><div style="font-weight:700;font-size:38px;line-height:1.1;margin-top:4px">${value}</div><div style="font-size:12px;margin-top:2px">${note}</div></div>`;
  const later = m.gaps.length - m.urgent;
  const bottom = m.gaps.length
    ? `Close ${m.urgent === 1 ? "gap 1" : `gaps ${range(1, m.urgent)}`} by ${dayMonth(m.phaseStart(1))}${later ? ` and ${theRest(later)} by ${dayMonth(m.phaseStart(2))}` : ""}.${m.projected === null ? "" : ` Closing the first ${m.urgent} would lift the score from ${m.score} to ${m.projected}, with ${m.remaining}.`}${m.exposure ? ` The Act sets penalties of up to ₹${m.exposure} crore for the kinds of duty involved.` : ""}`
    : m.open.length
      ? `Settle the ${many(m.open.length, "open check")} before ${m.deadline}.`
      : `Keep the position current before ${m.deadline}, and scan again after any site change.`;
  const failing = (test: (f: Finding) => boolean) => m.gaps.some(test);
  const decisions = [
    m.gaps.length || m.open.length ? "Name one person accountable for the plan and its dates." : "",
    failing((f) => f.control.id === "C-01") ? `Pause non-essential tags${replayVendors(m.grid).length ? ", session replay first," : ""} until a consent banner is live.` : "",
    failing((f) => f.control.id === "K-02") ? "Take advertising tools off pages aimed at children, unless counsel confirms an exemption." : "",
    m.gaps.filter((f) => /^(N-0[3-7]|G|R|E)/.test(f.control.id)).length > 1 ? "Approve one rewrite of the privacy notice that closes all of its gaps together." : "",
  ].filter(Boolean);
  const key = points(m);
  const ceiling = (items: Finding[] = []) => {
    const most = m.brief ? Math.max(0, ...items.map(penalty)) : 0;
    return most ? `<span style="flex:none;font-size:12px;font-weight:600;color:#8F1D17">Penalty up to ₹${most} crore</span>` : "";
  };
  const replay = m.brief ? replayVendors(m.grid) : [];
  const warning = replay.length
    ? `<div style="margin-top:16px;background:#FBE4E2;border-left:4px solid #B3261E;border-radius:6px;padding:12px 16px;font-size:13px;line-height:1.5;color:#5E1410"><strong>Check this now: session replay.</strong> Confirm that ${esc(listed(replay))} ${replay.length === 1 ? "masks" : "mask"} what visitors type. If ${m.gaps.some(asksParent) ? "a child’s" : "personal"} details are being captured, pause ${replay.length === 1 ? "it" : "them"} until that is fixed.</div>`
    : "";
  const closing = m.brief
    ? `The obligations assessed here apply from ${m.deadline}.${m.exposure ? ` For the kinds of duty involved, the Act allows penalties of up to ₹${m.exposure} crore (Schedule${m.exposure > 50 ? ", items 3 and 7" : ", item 7"}). That is the most it allows, not a forecast.` : ""}`
    : `<strong style="color:#FFFFFF">Bottom line.</strong> ${bottom}`;
  return {
    eyebrow: "EXECUTIVE SUMMARY",
    heading: headline(m),
    entry: ["Executive summary", "The result, the findings that matter and the decisions to make"],
    body: `${lead(`On ${formatLongDate(m.scannedOn)} we visited ${esc(m.site)} as a first-time visitor and read the pages it links to. Of the ${m.all.length} checks, ${m.scored} returned a clear result and ${m.met.length ? `${m.met.length} of those ${m.met.length === 1 ? "is" : "are"}` : "none of those is"} met. ${many(m.open.length, "check")} could not be settled from the website, and ${m.info.length} are reported but not scored.`)}
<div style="margin-top:20px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">${tile(`background:${INK};color:#FFFFFF`, "SCORE", "#8DB8FF", m.score ?? "–", esc(m.band))}${tile("background:#E3F4EA", beside("ok", "MET"), "#0F6232", m.met.length, "In place on the site")}${tile(PANEL, beside("bad", "TO ACTION"), "#8F1D17", m.gaps.length, "Known gaps")}${tile("background:#FFF1DC", beside("open", "TO CONFIRM"), "#8A4A00", m.open.length, "Not scored yet")}</div>
${h2(`${["One finding", "Two findings", "Three findings", "Four findings", "Five findings"][key.length - 1]} that ${key.length === 1 ? "matters" : "matter"}`)}<div style="margin-top:10px">${join(key, ([name, text, about], i) => `<div style="display:flex;gap:14px;padding:7px 0;border-top:1px solid ${RULE}"><div style="flex:none;width:28px;height:28px;border-radius:14px;background:${INK};color:#FFFFFF;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center">${i + 1}</div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:15px;font-weight:600;color:${INK}">${esc(name)}${i === 0 ? ceiling(about) : ""}</div><div style="font-size:13px;line-height:1.45;color:${BODY};margin-top:2px;${clamp(3)}">${esc(text)}</div></div></div>`)}</div>
${m.brief ? warning : decisions.length ? `${h2("Decisions to make now", 14)}<ul style="margin:6px 0 0;padding-left:20px;font-size:13px;line-height:1.55;color:${BODY}">${join(decisions, (d) => `<li>${d}</li>`)}</ul>` : ""}
<div style="margin-top:14px;background:${INK};color:#FFFFFF;border-radius:12px;padding:14px 22px;display:flex;gap:20px;align-items:center"><div style="flex:none;text-align:center;padding-right:20px;border-right:1px solid #3A5384"><div style="font-weight:700;font-size:38px;line-height:1;color:#8DB8FF">${m.days}</div><div style="font-size:12px;color:#D3DEF2;margin-top:4px">days left</div></div><div style="font-size:14px;line-height:1.55;color:#E6EDFA">${closing}</div></div>`,
  };
}

function scorePage(m: Model): Sheet {
  const counted = (status: Status) => m.all.filter((f) => f.result.status === status).length;
  const key = (status: Status, about: string) =>
    !counted(status) ? "" : `<div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:none;margin-top:2px">${icon(LOOK[status].icon, "", 22)}</div><div><div style="font-size:14px;font-weight:600"><span style="font-size:20px;font-weight:700;margin-right:6px">${counted(status)}</span>${LOOK[status].label}</div><div style="font-size:12.5px;line-height:1.45;color:${QUIET}">${about}</div></div></div>`;
  const assessable = m.all.length - m.info.length;
  const bar = (name: string, note: string, value: number, colour: string) =>
    `<div style="display:flex;align-items:center;gap:14px"><div style="flex:none;width:168px;font-size:13px;line-height:1.35;color:${BODY}"><strong>${name}</strong><br>${note}</div><div style="flex:1"><div style="width:${Math.max(8, Math.round((100 * value) / Math.max(1, m.all.length)))}%;height:34px;background:${colour};border-radius:6px;display:flex;align-items:center;padding-left:12px;box-sizing:border-box;color:#FFFFFF;font-weight:700;font-size:18px">${value}</div></div></div>`;
  const bands = [
    ["Low Compliance", "0–40", 40.5, "#B3261E"],
    ["Partially Compliant", "41–75", 35, "#A85A00"],
    ["Largely Compliant", "76–99, full at 100", 24.5, "#137A3F"],
  ] as const;
  const mark = (value: number, label: string) => `<div style="position:absolute;left:${value}%;top:-23px;transform:translateX(-50%);font-size:12px;font-weight:700;color:${INK};text-align:center;white-space:nowrap">${label}<div style="width:0;height:0;margin:1px auto 0;border:4px solid transparent;border-top-color:${INK};border-bottom:0"></div></div>`;
  const target = m.projected !== null && m.score !== null && m.projected - m.score >= 15 ? m.projected : null;
  const scale = m.score === null ? "" : `${h2("What the score means", 24)}<div style="position:relative;margin-top:34px">${mark(m.score, `${m.score} today`)}${target === null ? "" : mark(target, `${target} after gaps ${range(1, m.urgent)}`)}<div style="display:flex;gap:3px">${join(bands, ([name, limits, width, colour]) => `<div style="flex:${width} 1 0%"><div style="height:12px;border-radius:3px;background:${colour}"></div><div style="margin-top:6px;font-size:12px;font-weight:600">${name}</div><div style="font-size:12px;color:${QUIET}">${limits}</div></div>`)}</div></div>${target === null ? "" : source(`<strong style="color:${INK}">${target} is not full compliance: ${m.remaining}.</strong> A score is a weighted total, so a site can reach a higher band with gaps left. It assumes gaps ${range(1, m.urgent)} are closed and nothing else changes; open checks can move it once confirmed.`)}`;
  return {
    eyebrow: "SCORE AT A GLANCE",
    heading: `${m.scored} of the ${assessable} assessable checks gave a clear result, and ${m.met.length ? `${m.met.length} ${m.met.length === 1 ? "is" : "are"}` : "none is"} met.`,
    entry: ["Score at a glance", `How the ${m.all.length} checks split into met, open and observation`],
    body: `${lead("Each segment of the ring is one requirement, grouped by domain and read clockwise from the top.")}
<div style="margin-top:22px;display:flex;gap:34px;align-items:center"><div style="position:relative;flex:none;width:300px;height:300px">${ring(m, 300, "#FFFFFF")}${centred(`<div style="font-weight:700;font-size:76px;line-height:1;color:${INK}">${m.score ?? "–"}</div><div style="font-size:12px;color:${QUIET};margin-top:6px">out of 100</div><div style="font-size:14px;font-weight:700;margin-top:3px">${esc(m.band)}</div>`)}</div>
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:14px">${key("PASS", "The requirement is in place on the website.")}${key("GAP", "The requirement is not met on the website yet.")}${key("UNCLEAR", "Could not be seen on the website, so it is not scored.")}${key("NOT_ASSESSABLE", "Depends on internal processes or pages we could not see.")}${key("INFO", "For your information. It is not scored.")}</div></div>
${h2(`From ${m.all.length} checks to the score`, 28)}<div style="margin-top:14px;display:flex;flex-direction:column;gap:10px">${bar("All checks", "across the domains", m.all.length, INK)}${bar("Assessable", `${many(m.info.length, "observation")} set aside`, assessable, "#1B3A6B")}${bar("Clear result", "met or to action", m.scored, "#137A3F")}</div>
${source(`${m.score === null ? "" : "The score weights checks and domains by importance, so it is not the share of checks met. "}${m.working.checkable ? "The domain scorecard shows the working. " : ""}${m.gaps.some((f) => f.control.category === "retention") ? "How long data is kept is reported but not yet scored. " : ""}Evidence coverage of assessable checks: ${m.scored} of ${assessable}. Source: website scan, ${m.scanned}.`)}
${scale}`,
  };
}

function domainPage(m: Model): Sheet {
  const notApplicable = new Set(m.view.report.not_applicable_categories ?? []);
  const rows = m.view.category_order
    .concat(["retention", "informational"].filter((key) => !m.view.category_order.includes(key)))
    .map((key) => ({ key, items: m.all.filter((f) => f.control.category === key), score: m.view.report.category_scores[key] ?? null }))
    .filter((d) => d.items.length);
  const tag = (style: string, text: string) => `<div style="display:inline-block;${style};font-size:12px;font-weight:600;border-radius:12px;padding:4px 10px">${text}</div>`;
  const measure = (d: (typeof rows)[number]) => {
    if (d.items.every((f) => f.result.status === "INFO")) return tag("background:#ECEAFB;color:#3A2E92", "Reported only");
    if (d.key === "retention") return tag("background:#E9EDF4;color:#2B3752", "Not scored");
    if (notApplicable.has(d.key)) return tag("background:#E9EDF4;color:#2B3752", "Not applicable");
    if (d.score === null) return tag("background:#E9EDF4;color:#2B3752", "Not scored");
    const score = Math.round(d.score);
    return `<div style="font-weight:700;font-size:28px;line-height:1;color:${INK}">${score}</div><div style="height:6px;border-radius:3px;background:#E4E9F2;margin-top:6px"><div style="width:${score}%;height:6px;border-radius:3px;background:#1B3A6B"></div></div>`;
  };
  const count = (items: Finding[], ...statuses: Status[]) => items.filter((f) => statuses.includes(f.result.status)).length;
  const tally = (items: Finding[]) =>
    [
      [count(items, "PASS"), "met"],
      [count(items, "GAP"), "to action"],
      [count(items, "UNCLEAR", "NOT_ASSESSABLE"), "to check"],
      [count(items, "INFO"), "for information"],
    ]
      .filter(([n]) => n)
      .map(([n, word]) => `${n} ${word}`)
      .join(" · ");
  const scored = rows.filter((d) => d.score !== null && !notApplicable.has(d.key));
  const full = scored.filter((d) => d.score === 100).length;
  const nameOf = (key: string) => DOMAIN[key]?.name ?? key;
  const zero = scored.filter((d) => d.score === 0).map((d) => nameOf(d.key));
  const weakest = [...scored].sort((a, b) => a.score! - b.score!)[0];
  const legend = keyed((Object.keys(LOOK) as Status[]).filter((status) => m.all.some((f) => f.result.status === status)).map((status) => [LOOK[status].icon, LOOK[status].label]));
  const { today, next, checkable } = m.working;
  const later = m.projected !== null;
  const sums = checkable
    ? `${h2("How the score adds up", 18)}<div class="dense">${table(
        [["DOMAIN", later ? 28 : 40], ["WEIGHT", later ? 12 : 20], ["POINTS MET", later ? 18 : 20], [later ? "ADDS TODAY" : "ADDS", later ? 16 : 20], ...(later ? ([[`AFTER GAPS ${range(1, m.urgent)}`, 26]] as [string, number][]) : [])],
        `${join(today.rows, (row, i) => `<tr><th scope="row">${esc(nameOf(row.category))}</th><td>${row.weight}</td><td>${row.met} of ${row.assessed}</td><td>${today.adds[i].toFixed(2)}</td>${later ? `<td>${next.rows[i].met} of ${row.assessed}, adds ${next.adds[i].toFixed(2)}</td>` : ""}</tr>`)}${join(today.unweighted, (row, i) => `<tr><th scope="row">${esc(nameOf(row.category))}</th><td>0</td><td>${row.met} of ${row.assessed}</td><td>0.00</td>${later ? `<td>${next.unweighted[i].met} of ${row.assessed}, adds 0.00</td>` : ""}</tr>`)}<tr><th scope="row">Score, rounded</th><td>${today.weight}</td><td></td><td><strong>${m.score} (${today.total.toFixed(2)})</strong></td>${later ? `<td><strong>${m.projected} (${next.total.toFixed(2)})</strong></td>` : ""}</tr>`,
      )}</div>${source(`A High check is worth 3 points, Medium 2, Low 1. A domain adds weight × points met ÷ points with a clear result${today.weight === 100 ? "" : `, scaled up from ${today.weight} to 100 as the other domains gave no clear result`}. Open checks and observations are left out.${today.unweighted.length ? " Data Retention is reported but not yet scored." : ""}`)}${source(`<strong style="color:${INK}">Weights are ours, not the Act’s, and do not measure penalty risk.</strong>${m.gaps.some((f) => f.control.category === "children") ? ` Children’s Data has a low weight but the highest penalty ceiling (₹200 crore)${m.brief ? "" : ", so its gaps go in the first group of the action plan"}.` : ""}${today.rows.length > 1 ? ` With every weighted domain counted equally, the score would be ${today.level} today${later ? ` and ${next.level} after gaps ${range(1, m.urgent)}` : ""}.` : ""}`)}`
    : m.score === null && today.rows.length
      ? source(`No overall score is given because the domains with a clear result carry ${today.weight} of 100 in weight, and at least 50 is needed.`)
      : "";
  return {
    eyebrow: "DOMAIN SCORECARD",
    heading: !scored.length
      ? "No domain could be scored."
      : zero.length
        ? `${listed(zero)} ${zero.length === 1 ? "scores" : "score"} zero.`
        : full === scored.length
          ? "Every scored domain scores 100."
          : `${nameOf(weakest.key)} is the weakest domain, at ${Math.round(weakest.score!)}.`,
    entry: ["Domain scorecard", "Each domain’s status and how the score adds up"],
    body: `${lead("High-priority items carry more weight in a domain’s score. Each icon is one check, in ID order.")}
${legend}
<div style="margin-top:10px;border-top:2px solid ${INK}">${join(rows, (d) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 156px 92px;gap:14px;padding:7px 0;border-bottom:1px solid ${RULE};align-items:center"><div><div style="font-size:15px;font-weight:600;color:${INK}">${esc(DOMAIN[d.key]?.name ?? d.key)}<span style="font-size:12px;color:${BODY};margin-left:10px">${tally(d.items)}</span></div><div style="font-size:12px;line-height:1.35;color:${QUIET};margin-top:2px">${esc(DOMAIN[d.key]?.covers ?? "")}</div></div><div style="display:flex;gap:4px;flex-wrap:wrap">${join(d.items, (f) => icon(LOOK[f.result.status].icon, `${f.control.id}: ${LOOK[f.result.status].label}`))}</div><div>${measure(d)}</div></div>`)}</div>
${checkable ? "" : source(`Source: website scan of ${m.scanned}. Scores are per domain, from the scan’s check results.`)}${sums}`,
  };
}

function openPages(m: Model): Sheet[] {
  const consentOnly = m.open.every((f) => f.control.category === "consent_trackers");
  const matrix = SEVERITIES.map((severity) => ({ severity, items: m.open.filter((f) => f.control.severity === severity) })).filter((r) => r.items.length);
  const columns = (["UNCLEAR", "NOT_ASSESSABLE"] as const).filter((status) => m.open.some((f) => f.result.status === status));
  const cell = (items: Finding[]) =>
    `<div style="${PANEL};border-radius:8px;padding:8px 10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span style="font-weight:700;font-size:22px;color:${INK};margin-right:6px">${items.length}</span>${join(items, (f) => `<span style="background:#FFFFFF;border:1.4px solid #A85A00;border-radius:5px;font-size:12px;font-weight:600;padding:2px 6px">${f.control.id}</span>`)}</div>`;
  const grid = matrix.length
    ? `<div style="margin-top:18px;display:grid;grid-template-columns:90px repeat(${columns.length},minmax(0,1fr));gap:8px"><div></div>${join(columns, (status) => `<div style="font-size:12px;font-weight:600;color:${QUIET}">${beside(LOOK[status].icon, LOOK[status].label)}</div>`)}${join(matrix, (r) => `<div style="display:flex;align-items:center;font-size:12px">${chip(r.severity)}&nbsp;· ${r.items.length}</div>${join(columns, (status) => cell(r.items.filter((f) => f.result.status === status)))}`)}</div>`
    : "";
  const rows = (items: Finding[]) =>
    `<div class="dense">${table(
      [["ID", 8], ["CHECK", 24], ["PRIORITY", 15], ["WHAT GOOD LOOKS LIKE", 36], ["LAW", 17]],
      join(items, (f) => `<tr><th scope="row">${f.control.id}</th><td style="font-weight:600"><div style="${clamp(3)}">${esc(title(f))}</div></td><td style="white-space:nowrap">${beside(LOOK[f.result.status].icon, chip(f.control.severity), LOOK[f.result.status].label)}</td><td>${esc(checkCopy(f.control.id, f.control.title).todo || f.control.fix)}</td><td>${esc(law(f.control.references))}</td></tr>`),
    )}</div>`;
  const name = consentOnly && m.open.length ? "consent check" : "check";
  const heading = m.open.length ? `${many(m.open.length, name)} could not be tested and ${m.open.length === 1 ? "needs" : "need"} your confirmation.` : "No check is waiting for your confirmation.";
  const intro = lead(!m.open.length ? "Every assessable check returned a clear result on this scan." : consentOnly && m.banner === false ? "No consent banner was found, so there was nothing to test these checks against. They are open, not failed." : "These checks are open because they could not be tested from the website, not because they failed.");
  const parts = chunk(m.open, matrix.length > 2 ? 7 : 8, 13);
  return (parts.length ? parts : [[]]).map((items, i) => ({
    eyebrow: "CHECKS TO CONFIRM",
    heading: i ? "Checks to confirm, continued." : heading,
    entry: i ? undefined : ["Checks to confirm", `${many(m.open.length, "open check")} and what each needs to show`],
    body: `${i ? "" : intro + grid}${items.length ? rows(items) + source(`Open checks by priority. Source: website scan of ${m.scanned}.`) : ""}`,
  }));
}

function examples(m: Model) {
  const picked = ["children", "retention", "notice", "rights", "contact_grievance", "consent_trackers"].flatMap((area) => m.gaps.find((f) => f.control.category === area) ?? []).slice(0, 2);
  if (!picked.length) return "";
  return `${h2(picked.length === 1 ? "What we saw, one example" : "What we saw, two examples", 18)}<div class="dense">${table(
    [["REQUIREMENT", 27], ["WHAT WE SAW", 53], ["LAW", 20]],
    join(picked, (f) => `<tr><th scope="row" style="white-space:normal">${esc(title(f))}</th><td style="overflow-wrap:anywhere"><div style="${clamp(4)}">${esc(sighting(f))}</div><div style="margin-top:3px;color:${QUIET}">Evidence: ${esc(proof(f))}</div></td><td>${esc(law(f.control.references))}</td></tr>`),
  )}</div>`;
}

function evidencePage(m: Model): Sheet {
  const visits = [
    ["S1", "VISIT 1 · NO CHOICE MADE", "Before any choice was made."],
    ["S2", "VISIT 2 · ACCEPT", m.banner ? "After accepting the banner." : "There was no banner to accept."],
    ["S3", "VISIT 3 · REJECT", m.banner ? "After rejecting the banner." : "There was no banner to reject."],
  ] as const;
  const card = ([scenario, name, about]: (typeof visits)[number]) => {
    const n = recorded(scenario) ? m.grid?.rows.filter((r) => r.cells[scenario]?.seen).length : undefined;
    const note = m.grid && !recorded(scenario) ? "This visit was not recorded." : about;
    return `<div style="${PANEL};padding:14px 16px"><div style="font-size:12px;letter-spacing:.08em;font-weight:700;color:#1A5FD0">${name}</div><div style="font-weight:700;font-size:44px;line-height:1.05;color:${n === undefined ? QUIET : n && scenario === "S2" && m.banner ? INK : n ? "#8F1D17" : "#0F6232"};margin-top:8px">${n ?? "–"}</div><div style="font-size:12px;font-weight:600">tools</div><div style="font-size:12.5px;line-height:1.45;color:${QUIET};margin-top:6px">${note}</div></div>`;
  };
  const fact = (name: string, value: string, note: string, look: Icon) =>
    `<div style="border:1px solid ${RULE};border-radius:10px;padding:11px 14px"><div style="font-size:12px;color:${QUIET}">${name}</div><div style="font-size:15px;font-weight:700;margin-top:2px">${beside(look, value)}</div><div style="font-size:12px;color:${QUIET};margin-top:2px">${note}</div></div>`;
  const pages = m.view.discovered_pages;
  const runs = [...m.earlier.slice(-5).map((h) => ({ score: h.overall_score, label: dayMonth(dayOf(h)), now: false })), { score: m.score, label: "This scan", now: true }];
  const bars = join(runs, (r) => `<div style="width:44px;display:flex;flex-direction:column;align-items:center;gap:4px"><div style="font-size:13px;font-weight:700">${r.score ?? "–"}</div><div style="width:44px;height:${Math.round((r.score ?? 0) * 1.2)}px;background:${r.now ? INK : "#6F86B8"};border-radius:4px 4px 0 0"></div></div>`);
  const previous = m.previous;
  const change = previous
    ? `${source(`Compared with the scan of ${shortDate(dayOf(previous))}`)}${table(
        [["MEASURE", 40], ["BEFORE", 30], ["NOW", 30]],
        join(
          [
            ["Score", previous.overall_score ?? "–", m.score ?? "–"],
            ["Action required", previous.status_counts.GAP ?? 0, m.gaps.length],
            ["Met", previous.status_counts.PASS ?? 0, m.met.length],
          ],
          ([name, before, after]) => `<tr><th scope="row">${name}</th><td>${before}</td><td style="font-weight:700">${after}</td></tr>`,
        ),
      )}`
    : "";
  const recorded = (scenario: string) => Boolean(m.grid?.rows.some((r) => r.cells[scenario as "S1"]?.seen)) || m.view.scenarios.some((s) => s.scenario === scenario && s.banner_found !== null);
  const state = (visit: "S1" | "S2" | "S3", seen: boolean | undefined): [Icon, string] =>
    !recorded(visit) ? ["ask", "Visit not recorded"] : !seen ? ["none", "Did not load"] : visit === "S2" && m.banner ? ["ok", "Loaded after consent"] : visit === "S2" && m.banner === null ? ["open", "Loaded, consent unclear"] : ["alert", "Loaded without consent"];
  const domains = (m.all.find((f) => f.control.id === "I-02")?.result.details.third_party_domains ?? []) as { category: string; vendor: string | null }[];
  const known = domains.filter((d) => d.vendor);
  const loaders = [...new Set(known.filter((d) => d.category === "tag_manager").map((d) => d.vendor))];
  const counts = known.length && m.vendors
    ? source(`<strong style="color:${INK}">How the counts fit.</strong> This page counts ${many(m.vendors, "tool")}${adVendors(m.grid) ? `, of which ${adVendors(m.grid)} seen on visit 1 are advertising or marketing (the number used in the children’s check)` : ""}. Appendix A counts ${many(known.length, "web domain")} instead: one tool can use several. A cookie is not counted as another tool when a tool from the same company also loaded.${loaders.length ? ` Its count includes ${esc(listed(loaders as string[]))}, which loads other tools and is not counted as a tracking tool here.` : ""}`)
    : "";
  const names = m.grid?.rows.map((r) => r.vendor) ?? [];
  const early = m.grid?.rows.filter((r) => r.cells.S1?.seen).length ?? 0;
  const contact = m.all.find((f) => f.control.id === "G-01")?.result.status;
  const trend = !m.brief && m.earlier.length > 0;
  const listing = (m.grid?.rows ?? []).slice(0, m.brief ? (m.vendors > 6 ? 5 : 6) : m.vendors > 9 ? 8 : 9);
  const vendorTable = listing.length
    ? `${h2("What loaded, tool by tool", 22)}${table(
        [["TOOL", 30], ["CATEGORY", 25], ["NO CHOICE", 15], ["ACCEPT", 15], ["REJECT", 15]],
        join(listing, (r) => `<tr><th scope="row">${esc(r.vendor)}</th><td>${esc(cap(r.category.replace(/[-_]/g, " ")))}</td>${join(["S1", "S2", "S3"] as const, (visit) => {
          const now = state(visit, r.cells[visit]?.seen);
          return `<td>${icon(now[0], now[1])}</td>`;
        })}</tr>`),
      )}${keyed([...new Map(listing.flatMap((r) => (["S1", "S2", "S3"] as const).map((visit) => state(visit, r.cells[visit]?.seen)))).entries()])}${source(`${m.vendors > listing.length ? `Also loaded: ${esc(m.grid!.rows.slice(listing.length).map((r) => r.vendor).join(", "))}.` : m.brief ? "" : "This is the first scan on record, so there is no trend to show yet."} Source: website scan of ${m.scanned}.`)}`
    : m.brief ? "" : source("This is the first scan on record for this site, so there is no trend to show yet.");
  return {
    eyebrow: trend ? "SITE EVIDENCE AND TREND" : "SITE EVIDENCE",
    heading: early ? `${many(early, "tracking tool")} loaded before visitors made any choice.` : m.vendors ? `${many(m.vendors, "tracking tool")} loaded across the visits.` : "No known tracker loaded on any visit.",
    entry: trend ? ["Site evidence and trend", "Visits, tools seen and the score over time"] : ["Site evidence", "Visits and the tracking tools seen on each"],
    body: `${lead("We visit as a first-time visitor three times: once making no choice, once accepting the cookie banner and once rejecting it.")}
${h2("Tracking tools that loaded, by visit", 22)}<div style="margin-top:12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${join(visits, card)}</div>
${trend && names.length ? source(`<span style="${clamp(3)}">Seen: ${esc(names.join(", "))}.</span>`) : ""}
${m.brief ? "" : `<div style="margin-top:12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${fact("Cookie banner", m.banner === null ? "Unknown" : m.banner ? "Seen" : "Not seen", "Across the visits", m.banner ? "ok" : m.banner === null ? "open" : m.vendors ? "bad" : "none")}${fact("Privacy notice", pages.policy ? "Found" : "Not found", "Read for notice and rights", pages.policy ? "ok" : "open")}${fact("Privacy contact", contact === "PASS" ? "Published" : contact === "GAP" ? "Not published" : "Not confirmed", pages.grievance || pages.contact ? "A contact page was read" : "No separate contact page found", contact === "PASS" ? "ok" : contact === "GAP" ? "bad" : "open")}</div>`}
${trend ? `<div style="margin-top:22px;display:flex;gap:30px;align-items:flex-start"><div style="flex:none;width:360px">${h2("Score over time", 0)}${runs.every((r) => r.score === null) ? source("No scan of this site has a score to plot yet.") : `<div style="margin-top:14px;border-bottom:2px solid ${INK};height:150px;display:flex;align-items:flex-end;justify-content:space-around">${bars}</div><div style="margin-top:6px;display:flex;justify-content:space-around;font-size:12px;color:${QUIET};text-align:center">${join(runs, (r) => `<div style="width:52px">${r.label}</div>`)}</div>`}</div><div style="flex:1;min-width:0">${h2("Change since last scan", 0)}${change}</div></div>` : vendorTable}${m.brief ? examples(m) : counts}`,
  };
}

function roadmapPage(m: Model): Sheet {
  const unverified = (severities: Severity[]) => m.open.filter((f) => severities.includes(f.control.severity));
  const high = unverified(["high"]);
  const rest = unverified(["medium", "low"]);
  const tile = (style: string, colour: string, n: number, name: string, note: string) =>
    `<div style="${style};border-radius:10px;padding:12px 16px"><div style="font-weight:700;font-size:32px;line-height:1;color:${colour}">${n}</div><div style="font-size:13px;font-weight:600;margin-top:6px">${name}</div><div style="font-size:12px;line-height:1.4;margin-top:2px">${note}</div></div>`;
  const later = m.gaps.length - m.urgent;
  const phases = [
    m.gaps.length
      ? ["Fix first", [`Close ${m.urgent === 1 ? "gap 1" : `gaps ${range(1, m.urgent)}`} in the action plan.`, "Name one accountable owner.", high.length ? `Confirm the ${many(high.length, "high-priority open check")}.` : "Record each decision."]]
      : ["Confirm", ["List every tag, pixel and analytics tool.", "List each form that asks for optional consent.", "Confirm the open checks."]],
    m.gaps.length
      ? ["Fix the rest", [later ? `Close ${later === 1 ? `gap ${m.gaps.length}` : `gaps ${range(m.urgent + 1, m.gaps.length)}`}.` : "Finish any late fixes.", rest.length ? "Confirm the remaining open checks." : "Keep evidence of each fix.", "Update the privacy notice once, with every change."]]
      : ["Implement", ["Make any change the confirmations call for.", "Add a persistent way to withdraw consent.", "Record decisions and their evidence."]],
    ["Verify", ["Scan the site again.", "Record each confirmed check.", "Review findings with legal counsel."]],
    ["Sustain", ["Keep a buffer for late fixes.", "Scan after every site or tag change.", "Keep declarations current."]],
  ] as [string, string[]][];
  const areas = [...new Set(m.gaps.map((f) => f.control.category))]
    .map((key) => ({ key, items: m.gaps.filter((f) => f.control.category === key) }))
    .sort((x, y) => Math.max(...y.items.map(penalty)) - Math.max(...x.items.map(penalty)) || y.items.length - x.items.length);
  const exposure = areas.length
    ? `${h2("Penalty exposure by area", 22)}${table(
        [["AREA", 30], ["GAPS", 34], ["MAXIMUM PENALTY", 36]],
        join(areas, ({ key, items }) => {
          const top = Math.max(...items.map(penalty));
          return `<tr><th scope="row">${esc(DOMAIN[key]?.name ?? cap(key))}</th><td>${items.length} (${join(items, (f, i) => `${i ? ", " : ""}${m.gaps.indexOf(f) + 1}`)})</td><td>${top ? `<strong>Up to ₹${top} crore</strong> · Schedule, item ${top === 200 ? 3 : 7}` : "Good practice"}</td></tr>`;
        }),
      )}${source("Numbers in brackets match the action plan. These are ceilings in the Act’s Schedule, not forecasts. The Board can impose a penalty only for a significant breach, after an inquiry, and weighs its nature, gravity and duration (s.33).")}`
    : "";
  return {
    eyebrow: "RISK VIEW AND ROADMAP",
    heading: m.gaps.length
      ? `${many(m.gaps.length, "known gap")} to close before ${m.deadline}.`
      : `No known gaps${m.open.length ? `, and ${many(m.open.length, "check")} to confirm` : ""} before ${m.deadline}.`,
    entry: ["Risk view and roadmap", `Penalty exposure and the path to ${m.deadline}`],
    body: `<div style="margin-top:16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${tile(PANEL, m.gaps.length ? "#8F1D17" : "#0F6232", m.gaps.length, beside(m.gaps.length ? "bad" : "ok", "Known gaps"), "Requirements not met on the website")}${tile("background:#FBE4E2", "#8F1D17", high.length, beside("open", "Unverified, high priority"), high.map((f) => f.control.id).join(", ") || "None")}${tile("background:#FFF1DC", "#8A4A00", rest.length, beside("open", "Unverified, other"), rest.map((f) => f.control.id).join(", ") || "None")}</div>
${exposure}
${h2(`Suggested path to ${m.deadline}`, 22)}<div style="margin-top:14px;display:flex;justify-content:space-between;font-size:12px;font-weight:600"><span>Today · ${m.today}</span><span>DPDP Rules obligations apply · ${m.deadline}</span></div>
<div style="margin-top:6px;display:flex;gap:3px;height:40px">${join(phases, ([name], i) => `<div style="flex:${PHASES[i]} 1 0%;background:${[INK, "#1B3A6B", "#2F5597", "#3E65AE"][i]};display:flex;align-items:center;padding-left:12px;color:#FFFFFF;font-size:13px;font-weight:700">${i + 1} ${name}</div>`)}</div>
<div style="margin-top:6px;display:flex;gap:3px;font-size:12px;color:${QUIET}">${join(PHASES, (weight, i) => `<div style="flex:${weight} 1 0%">${dayMonth(m.phaseStart(i))} – ${dayMonth(m.phaseStart(i + 1))}</div>`)}</div>
<div style="margin-top:18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${join(phases, ([name, steps], i) => `<div style="border:1px solid ${RULE};border-radius:10px;padding:11px 16px"><div style="font-size:15px;font-weight:700;color:${INK}"><span style="color:#1A5FD0;margin-right:6px">${i + 1}</span>${name}</div><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px;line-height:1.45;color:${BODY}">${join(steps, (step) => `<li>${step}</li>`)}</ul></div>`)}</div>
${source(`Phase dates are suggested sequencing over the ${m.days} days left. The only fixed date is ${m.deadline}.`)}`,
  };
}

function planPages(m: Model): Sheet[] {
  const later = m.gaps.length - m.urgent;
  const raised = m.gaps.flatMap((f, i) => (penalty(f) > 50 && f.control.severity !== "high" ? [{ at: i + 1, severity: f.control.severity }] : []));
  const why = raised.length
    ? `Priority is the label the score uses, so ${raised.length === 1 ? "gap" : "gaps"} ${listed(raised.map((r) => String(r.at)))} ${raised.length === 1 ? "stays" : "stay"} ${cap(raised[0].severity)}, but ${raised.length === 1 ? "it comes" : "they come"} first because the penalty ceiling is ₹200 crore. `
    : later ? "High-priority gaps come first. " : "";
  const rows = m.gaps.map((f, i) => {
    const copy = adviceFor(f, m.grid);
    const action = (copy.action ?? (copy.todo || f.control.fix)).replace(/\.$/, "");
    const max = penalty(f);
    return {
      height: 16 + 17.4 * Math.ceil(action.length / 36),
      html: `<tr><th scope="row">${i + 1}</th><td style="font-weight:600">${esc(action)}</td><td>${f.control.id === "C-03" ? "Website, Legal" : esc(copy.lead.replace(/ Team$/, ""))}</td><td style="white-space:nowrap;font-weight:600">${dayMonth(m.phaseStart(i < m.urgent ? 1 : 2))}</td><td>${chip(f.control.severity)}</td><td style="white-space:nowrap">${max ? `₹${max} crore` : "Advisory"}</td><td>${level(f.result.confidence)}</td></tr>`,
    };
  });
  return pack(rows, 780).map((body, page) => ({
    eyebrow: "ACTION PLAN",
    heading: page ? "Action plan, continued." : `Close ${many(m.urgent, "gap")} by ${dayMonth(m.phaseStart(1))}${later ? `, then ${theRest(later)} by ${dayMonth(m.phaseStart(2))}` : ""}.`,
    entry: page ? undefined : ["Action plan", "Every gap with an owner, a target date and its exposure"],
    body: `${page ? "" : lead(`${why}Owners and dates are suggestions to confirm with your teams.`)}${table([["#", 4], ["ACTION", 43], ["OWNER", 10], ["BY", 9], ["PRIORITY", 11], ["PENALTY", 11], ["CONFIDENCE", 12]], body)}${source(`Penalty is the most the Act allows for that kind of duty (Schedule, items 3 and 7), not a forecast. ${m.gaps.some((f) => !penalty(f)) ? "Advisory items are good practice we recommend. " : ""}Confidence is how certain the scan is: recheck Medium and Low items before acting. A gap is closed when its check passes on a new scan.`)}`,
  }));
}

function fixPages(m: Model): Sheet[] {
  const rows = m.gaps.map((f, i) => {
    const copy = adviceFor(f, m.grid);
    const saw = sighting(f);
    const fix = copy.todo || f.control.fix;
    const why = copy.why ?? (f.control.category === "retention" ? "The Act requires data to be erased once its purpose ends or consent is withdrawn, unless a law says to keep it." : "");
    const cite = `${f.control.id} · ${law(f.control.references)}`;
    const lines = Math.max(Math.ceil((copy.title.length + 4) / 19) + Math.ceil(cite.length / 22), Math.ceil(saw.length / 35) + Math.ceil((proof(f).length + 10) / 38), Math.ceil(why.length / 16), Math.ceil(fix.length / 24));
    return {
      height: 17 + 16.2 * lines,
      html: `<tr><th scope="row" style="white-space:normal">${i + 1}. ${esc(copy.title)}<div style="margin-top:3px;font-weight:400;color:${QUIET}">${esc(cite)}</div></th><td style="overflow-wrap:anywhere">${esc(saw)}<div style="margin-top:3px;color:${QUIET}">Evidence: ${esc(proof(f))}</div></td><td>${esc(why)}</td><td>${esc(fix)}</td></tr>`,
    };
  });
  return pack(rows, 855).map((body, page) => ({
    eyebrow: "REMEDIATION DETAIL",
    heading: page ? "Remediation detail, continued." : "What we saw for each gap, and how to close it.",
    entry: page ? undefined : ["Remediation detail", "What we saw, the evidence and the fix for each gap"],
    body: `<div class="dense">${table([["GAP", 21], ["WHAT WE SAW", 36], ["WHY", 18], ["FIX", 25]], body)}</div>`,
  }));
}

function registerPages(m: Model): Sheet[] {
  const parts = chunk(m.met, 8);
  if (!parts.length) parts.push([]);
  if (m.info.length && parts.at(-1)!.length > 6) parts.push([]);
  const observed = m.info.length
    ? `${h2("Observations, reported but not scored", 24)}${table(
        [["ID", 11], ["OBSERVATION", 24], ["WHAT WE SAW", 65]],
        join(m.info, (f) => `<tr><th scope="row" style="color:#3A2E92">${beside("info", f.control.id, "Observation")}</th><td style="font-weight:600">${esc(title(f))}</td><td style="overflow-wrap:anywhere">${esc(found(f))}</td></tr>`),
      )}`
    : "";
  return parts.map((items, i) => ({
    eyebrow: "APPENDIX A",
    heading: i ? "Evidence register, continued." : !m.scored ? "No requirement gave a clear result." : m.met.length ? `${m.met.length} of ${many(m.scored, "requirement")} with a clear result ${m.met.length === 1 ? "is" : "are"} met.` : `None of the ${many(m.scored, "requirement")} with a clear result is met yet.`,
    entry: i ? undefined : ["Appendix A: evidence register", "Requirements met and observations, with what we saw"],
    body: `${
      items.length
        ? `<div class="dense">${table(
            [["ID", 11], ["REQUIREMENT", 22], ["PRIORITY", 12], ["WHAT WE FOUND", 38], ["LAW", 17]],
            join(items, (f) => `<tr><th scope="row" style="color:#0F6232">${beside("ok", f.control.id, "Met")}</th><td style="font-weight:600">${esc(title(f))}</td><td>${chip(f.control.severity)}</td><td style="overflow-wrap:anywhere">${esc(found(f))}</td><td>${esc(law(f.control.references))}</td></tr>`),
          )}</div>${source(`Findings are condensed from the scan’s evidence notes. Source: website scan of ${m.scanned}.`)}`
        : i
          ? ""
          : lead("No requirement was confirmed as met on this scan.")
    }${i === parts.length - 1 ? observed : ""}`,
  }));
}

function fixesPage(m: Model): Sheet {
  const count = m.gaps.length;
  return {
    eyebrow: "FIXES AT A GLANCE",
    heading: count ? `${count === 1 ? "One fix" : `${count} fixes`} to make, in priority order.` : "No gaps to fix.",
    body: `<p style="margin:14px 0 0;font-size:14px;line-height:1.55;color:${BODY}">Each line is the change that closes the gap. The action plan in the full report gives the owner, the target date and the evidence for each one.</p>
<div style="margin-top:16px;border-top:2px solid ${INK}">${join(m.gaps, (f, i) => `<div style="display:grid;grid-template-columns:44px minmax(0,1fr);gap:14px;padding:11px 0;border-bottom:1px solid ${RULE};align-items:baseline"><div style="font-weight:700;font-size:16px;color:#1A5FD0">${String(i + 1).padStart(2, "0")}</div><div><div style="font-size:15px;font-weight:600;color:${INK}">${esc(copyOf(f).action || copyOf(f).todo || title(f))}</div><div style="font-size:12.5px;line-height:1.4;color:${QUIET};margin-top:2px">${esc(title(f))}</div></div></div>`)}</div>`,
  };
}

function methodPage(m: Model): Sheet {
  const visit = (n: number, name: string, note: string) =>
    `<div style="${PANEL};padding:12px 14px"><div style="font-weight:700;font-size:26px;line-height:1;color:#1A5FD0">${n}</div><div style="font-size:14px;font-weight:700;margin-top:6px">${name}</div><div style="font-size:12px;line-height:1.45;color:${QUIET};margin-top:2px">${note}</div></div>`;
  const row = (label: string, value: string) => `<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid ${RULE}"><div style="flex:none;width:92px;color:${QUIET}">${label}</div><div style="font-weight:600;overflow-wrap:anywhere">${esc(value)}</div></div>`;
  const pages = Object.entries(m.view.discovered_pages).slice(0, 4);
  const linkedAs = m.all.flatMap((f) => f.result.evidence).map((e) => (pages[0] && e.excerpt?.includes(m.view.discovered_pages.policy) ? /<a [^>]*>([^<]{3,40})<\/a>/.exec(e.excerpt)?.[1].trim() : "")).find(Boolean);
  const kids = m.view.report.children_data;
  const visits = m.view.scenarios.filter((s) => s.banner_found !== null).length || 3;
  const made = `The scan made ${["one visit", "two visits", "three visits"][visits - 1]}`;
  return {
    eyebrow: m.brief ? "METHOD AND LIMITS" : "APPENDIX B",
    heading: pages.length ? `${made} and read ${many(pages.length, "linked page")}.` : `${made} and found no policy or contact page.`,
    entry: ["Appendix B: method and scope", "How the site was assessed, its limits and the terms used"],
    body: `${h2("How the site was assessed", 14)}<div style="margin-top:12px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${visit(1, "Ignore", "First-time visit; any cookie banner left alone.")}${visit(2, "Accept", "Second visit; the banner accepted if present.")}${visit(3, "Reject", "Third visit; the banner rejected if present.")}${visit(4, "Read", "Linked notice and contact pages read.")}</div>
<div style="margin-top:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;font-size:12.5px;line-height:1.45"><div>${h2("Scan details", 0)}<div style="margin-top:8px;border-top:2px solid ${INK}">${row("Site", m.site)}${row("Scanned", m.scanned)}${row("Previous scan", m.previous ? shortDate(dayOf(m.previous)) : "None on record")}${row("Children’s data", kids === "no" ? "Declared not collected" : kids === "yes" ? "Declared collected" : "Not declared")}</div></div><div>${h2("Pages read", 0)}<div style="margin-top:8px;border-top:2px solid ${INK}">${pages.length ? join(pages, ([kind, url]) => `<div style="padding:8px 0;border-bottom:1px solid ${RULE}"><div style="color:${QUIET}">${esc(kind === "policy" ? "Privacy notice" : `${cap(kind.replaceAll("_", " "))} page`)}</div><div style="font-weight:600;color:#1A5FD0;overflow-wrap:anywhere;${clamp(2)}">${esc(url)}</div>${kind === "policy" && linkedAs ? `<div style="color:${QUIET}">The website links to this page as “${esc(linkedAs)}”.</div>` : ""}</div>`) : source("No policy or contact page was found.")}</div></div></div>
${h2("Scope and limits to keep in mind", 16)}<ul style="margin:6px 0 0;padding-left:20px;font-size:12.5px;line-height:1.45;color:${BODY}"><li>The score covers only checks with a clear result. High-priority items weigh more within a domain.</li><li>The tracker check matches known third-party services. First-party analytics endpoints are not detected.</li><li>Notice checks look for required content. They do not judge legal sufficiency or drafting quality.</li><li>Internal systems, contracts, staff processes and backend security were not assessed.</li></ul>
${h2("Terms used", 14)}<div style="margin-top:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 28px;font-size:12.5px;line-height:1.45;color:${BODY}"><div><strong>Data Fiduciary.</strong> The organisation that decides why and how personal data is processed.</div><div><strong>Data Principal.</strong> The individual whose personal data it is, such as a website visitor.</div><div><strong>DPO.</strong> Data Protection Officer, or another person authorised to answer data questions.</div><div><strong>Board.</strong> The Data Protection Board of India, where complaints can be made.</div></div>
<div style="margin-top:14px;background:${INK};color:#E6EDFA;border-radius:10px;padding:12px 18px;font-size:12.5px;line-height:1.55"><strong style="color:#FFFFFF">Important.</strong> This assessment reflects information publicly visible on the website at the time of the assessment. It is not legal advice or a certification of compliance. Please review the findings with your legal counsel.</div>`,
  };
}

function closingPage(m: Model): Sheet {
  const { name, email, phone, booking } = m.contact;
  const gaps = m.gaps.length;
  const open = m.open.length;
  const help = [
    gaps ? (gaps === 1 ? "the fix for the gap we found" : `the fix for each of the ${gaps} gaps`) : "",
    gaps > 1 ? "what to tackle first" : "",
    open ? `how to check the ${open === 1 ? "open item" : `${open} open items`}` : "",
    gaps || open ? "" : "how to keep this position after a site change",
  ].filter(Boolean);
  const adds = [
    gaps ? ["Action plan", "Every gap in order, each with an owner, a target date and its penalty ceiling."] : [],
    gaps ? ["Fixes", "What we saw for each gap and what to change on the website or in the notice."] : [],
    open ? ["Open checks", "What each unconfirmed check needs to show before it can be scored."] : [],
    ["Roadmap", `The work in phases up to ${m.deadline}, ending with a new scan to confirm it.`],
    ["Evidence register", "Each requirement already met, what we found and the law it rests on."],
  ].filter((row) => row.length);
  const mail = `mailto:${email}?subject=${encodeURIComponent(`DPDP action plan for ${m.site} (${m.id})`)}`;
  const call = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`DPDP call: ${m.site} and PineBrook Technologies`)}&details=${encodeURIComponent(`Google Meet call about the DPDP gap check for ${m.site}. Report ID ${m.id}.`)}&add=${encodeURIComponent(DPDPA_INBOX)}`;
  const cta = (href: string, text: string, style: string) => `<a href="${esc(href)}" style="flex:1;text-align:center;border-radius:8px;padding:14px 12px;font-size:16px;font-weight:700;text-decoration:none;${style}">${text}</a>`;
  const line =(label: string, value: string) => `<div style="display:flex;gap:16px;padding:9px 0;border-top:1px solid #3A5384"><div style="flex:none;width:110px;color:#C2CFE6">${label}</div><div style="font-weight:600;overflow-wrap:anywhere">${value}</div></div>`;
  return {
    eyebrow: "NEXT STEP",
    heading: gaps ? "Get your action plan." : open ? "Settle your open checks." : "Keep your position current.",
    body: `<p style="margin:16px 0 0;font-size:18px;line-height:1.55;color:${BODY}">Our team can walk you through ${listed(help)}.</p>
${h2("What the full report adds", 34)}<div style="margin-top:12px;border-top:2px solid ${INK}">${join(adds, ([what, about]) => `<div style="display:flex;gap:20px;padding:14px 0;border-bottom:1px solid ${RULE}"><div style="flex:none;width:150px;font-size:15px;font-weight:600;color:${INK}">${what}</div><div style="font-size:14px;line-height:1.5;color:${BODY}">${about}</div></div>`)}</div>
<div style="margin-top:36px;background:${INK};color:#FFFFFF;border-radius:12px;padding:24px 28px"><div style="font-family:${SERIF};font-weight:600;font-size:22px">Talk to PineBrook Technologies</div><div style="margin:8px 0 16px;font-size:14px;line-height:1.55;color:#D3DEF2">Quote report ID ${esc(m.id)} so we can open your results before we speak.</div><div style="font-size:14px;line-height:1.5">${name ? line("Contact", esc(name)) : ""}${phone ? line("Phone", esc(phone)) : ""}</div><div style="display:flex;gap:14px;margin-top:20px">${cta(booking || call, "Book a call", `background:#8DB8FF;color:${INK};border:1px solid #8DB8FF`)}${cta(mail, "Email our team", "color:#FFFFFF;border:1px solid #8DB8FF")}</div><div style="margin-top:12px;font-size:13px;color:#D3DEF2">${esc(email)}</div></div>`,
  };
}

function flyer(m: Model) {
  const gaps = m.gaps.length;
  const help = [gaps ? `the fix for ${gaps === 1 ? "the gap" : `each of the ${gaps} gaps`}` : "", gaps > 1 ? "what to tackle first" : "", m.open.length ? `how to settle ${m.open.length === 1 ? "the open check" : `the ${m.open.length} open checks`}` : ""].filter(Boolean);
  const subject = `DPDP gap check for ${m.site} (${m.id})`;
  const call = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`DPDP call: ${m.site} and PineBrook Technologies`)}&details=${encodeURIComponent(`Google Meet call about the DPDP gap check for ${m.site}. Report ID ${m.id}.`)}&add=${encodeURIComponent(DPDPA_INBOX)}`;
  const mail = `mailto:${DPDPA_INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hello PineBrook team,\r\n\r\nPlease connect me with an expert about the DPDP gap check for ${m.site}, report ID ${m.id}.\r\n\r\nName:\r\nPhone:\r\nA good time to talk:\r\n`)}`;
  const button = (href: string, text: string, style: string) => `<a href="${esc(href)}" style="flex:1;text-align:center;border-radius:8px;padding:14px 12px;font-size:16px;font-weight:700;text-decoration:none;${style}">${text}</a>`;
  const stat = (value: number, colour: string, label: string) => `<div style="border-top:1px solid #3A5384;padding-top:10px"><div style="font-weight:700;font-size:32px;line-height:1;color:${colour}">${value}</div><div style="font-size:13px;line-height:1.4;color:#D3DEF2;margin-top:6px">${label}</div></div>`;
  const ceiling = (items: Finding[] = []) => {
    const most = Math.max(0, ...items.map(penalty));
    return most ? `<span style="flex:none;font-size:12px;font-weight:600;color:#8F1D17">Penalty up to ₹${most} crore</span>` : "";
  };
  return `<section class="page">
<div style="background:${INK};color:#FFFFFF;padding:36px 56px 32px">
<div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-family:${SERIF};font-weight:600;font-size:20px">PineBrook Technologies</span><span style="font-size:12px;letter-spacing:.16em;font-weight:600;color:#8DB8FF">DPDP GAP CHECK</span></div>
<div style="display:flex;gap:32px;align-items:center;margin-top:30px"><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:500;color:#8DB8FF;overflow-wrap:anywhere">${esc(m.site)}</div><h1 style="margin:10px 0 0;font-family:${SERIF};font-weight:600;font-size:34px;line-height:1.14;letter-spacing:-.01em;text-wrap:balance">${esc(headline(m))}</h1><p style="margin:14px 0 0;font-size:14px;line-height:1.55;color:#D3DEF2">On ${formatLongDate(m.scannedOn)} we visited the website as a first-time visitor and compared what we saw with India’s Digital Personal Data Protection Act and Rules.</p></div>
<div style="flex:none;position:relative;width:200px;height:200px">${ring(m, 200, INK)}${centred(`<div style="font-weight:700;font-size:50px;line-height:1">${m.score ?? "–"}</div><div style="font-size:12px;color:#C2CFE6;margin-top:4px">out of 100</div><div style="font-size:12px;font-weight:600;color:${bandColour(m.band)};margin-top:3px">${esc(m.band)}</div>`)}</div></div>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:26px">${stat(m.met.length, "#5CD08A", "requirements met")}${stat(gaps, "#FF8A8A", "need action")}${stat(m.open.length, "#FFB454", "to confirm")}${stat(m.days, "#8DB8FF", `days to ${m.deadline}`)}</div></div>
<div style="padding:26px 56px 0">${h2("What stood out", 0)}<div style="margin-top:12px">${join(points(m).slice(0, 3), ([name, text, about]) => `<div style="padding:12px 0;border-top:1px solid ${RULE}"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:16px;font-weight:600;color:${INK}">${esc(name)}${ceiling(about)}</div><div style="font-size:13.5px;line-height:1.5;color:${BODY};margin-top:4px">${esc(text)}</div></div>`)}</div>
<div style="margin-top:14px;background:${INK};color:#FFFFFF;border-radius:12px;padding:24px 28px"><div style="font-family:${SERIF};font-weight:600;font-size:23px">${gaps ? "See how to close the gaps." : "Talk to our experts."}</div><p style="margin:8px 0 18px;font-size:14px;line-height:1.55;color:#D3DEF2">In one call we can walk you through ${help.length ? listed(help) : "how to keep this position after a site change"}.</p><div style="display:flex;gap:14px">${button(m.contact.booking || call, "Book a Google Meet call", `background:#8DB8FF;color:${INK};border:1px solid #8DB8FF`)}${button(mail, "Connect with experts", "color:#FFFFFF;border:1px solid #8DB8FF")}</div><div style="margin-top:14px;font-size:13px;color:#D3DEF2">${DPDPA_INBOX}${m.contact.phone ? ` · ${esc(m.contact.phone)}` : ""}</div></div></div>
<div style="position:absolute;left:56px;right:56px;bottom:30px;border-top:1px solid ${RULE};padding-top:10px;font-size:12px;line-height:1.5;color:${QUIET}">Based on what was publicly visible on ${m.scanned}. ${m.exposure ? "Penalties are the most the Act allows, not a forecast. " : ""}Not legal advice or a certification of compliance. Report ID ${esc(m.id)}.</div></section>`;
}
export function reportHtml(data: ReportData, edition: Edition) {
  const m = model(data, edition === "gap");
  let pages = edition === "flyer" ? flyer(m) : cover(m, edition);
  if (edition === "full") {
    const sheets = [summary(m), ...planPages(m), scorePage(m), domainPage(m), ...openPages(m), evidencePage(m), roadmapPage(m), ...fixPages(m), ...registerPages(m), methodPage(m)];
    const all = [contents(m, sheets), ...sheets];
    pages += join(all, (s, i) => sheet(m, s, i + 2));
  } else if (edition === "gap") pages += join([summary(m), fixesPage(m), evidencePage(m), closingPage(m), domainPage(m), methodPage(m)], (s, i) => sheet(m, s, i + 2));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(m.site)} · ${esc(m.id)}</title><style>${m.fontCss}
@page{size:794px 1123px;margin:0}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Inter',sans-serif;color:#14213D}
.page{width:794px;height:1123px;box-sizing:border-box;position:relative;overflow:hidden;background:#FFFFFF;break-after:page}
.t{width:100%;border-collapse:separate;border-spacing:0}
.t th{text-align:left;padding:8px;font-size:12px;font-weight:600}
.t thead th{background:${INK};color:#FFFFFF;letter-spacing:.06em}
.t td,.t tbody th{padding:7px 8px;font-size:12px;line-height:1.45;vertical-align:top;border-bottom:1px solid ${RULE};text-align:left}
.t tbody th{white-space:nowrap;font-weight:700}
.t tbody td{font-weight:400}
.dense .t td,.dense .t tbody th{line-height:1.35}
.t tbody tr:last-child td,.t tbody tr:last-child th{border-bottom:2px solid ${INK}}
</style></head><body>${pages}</body></html>`;
}
