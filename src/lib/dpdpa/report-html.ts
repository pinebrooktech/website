import { bandLabel } from "./band";
import { findings, formatLongDate, plural, priorityOrder, type Finding } from "./format";
import { assessmentDate, checkCopy, DOMAIN, plainFinding, reportId, shortFinding } from "./report-copy";
import type { ReportView, ScanSummary, Severity, Status, TrackerGrid } from "./types";

export type ReportData = { view: ReportView; grid: TrackerGrid | null; history: ScanSummary[]; contact: string; now: Date; fontCss: string };
export type Edition = "gap" | "full";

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
const title = (f: Finding) => checkCopy(f.control.id, f.control.title).title;
const found = (f: Finding) =>
  shortFinding(plainFinding(f.result.summary))
    .replace(/\(s\)/g, "s")
    .replace(/across scenarios/g, "across the visits")
    .replace(/\s*\(\d+ more in the full list\)/g, "");
const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

const LOOK: Record<Status, { label: string; fill: string; square: string }> = {
  PASS: { label: "Met", fill: "#5CD08A", square: "background:#137A3F" },
  GAP: { label: "Action required", fill: "#FF8A8A", square: "background:repeating-linear-gradient(45deg,#B3261E 0 2px,#FFFFFF 2px 5px);border:1.6px solid #B3261E" },
  UNCLEAR: { label: "Not evident on website", fill: "#FFB454", square: "background:#FFFFFF;border:1.6px solid #A85A00" },
  NOT_ASSESSABLE: { label: "Needs your confirmation", fill: "#FFB454", square: "background:radial-gradient(#A85A00 1px,transparent 1.2px) 0 0/5px 5px,#FFF1DC;border:1.6px solid #A85A00" },
  INFO: { label: "Observation", fill: "#A9A3F5", square: "background:#ECEAFB;border:1.6px solid #4338A0" },
};
const PRIORITY_CHIP: Record<Severity, string> = { high: "background:#FBE4E2;color:#8F1D17", medium: "background:#E9EDF4;color:#2B3752", low: "background:#E9EDF4;color:#2B3752" };
const SEVERITIES: Severity[] = ["high", "medium", "low"];

function model({ view, grid, history, now, contact, fontCss }: ReportData) {
  const { report } = view;
  const all = findings(view);
  const order = priorityOrder(view);
  const of = (...statuses: Status[]) => all.filter((f) => statuses.includes(f.result.status));
  const met = of("PASS");
  const gaps = of("GAP").sort(order);
  const open = of("UNCLEAR", "NOT_ASSESSABLE").sort(order);
  const info = of("INFO");
  const score = report.overall_score;
  const scannedOn = assessmentDate(report.scan_id, report.scanned_at);
  const earlier = history
    .filter((h) => h.scan_id !== report.scan_id && Date.parse(h.scanned_at) < Date.parse(report.scanned_at))
    .sort((a, b) => Date.parse(a.scanned_at) - Date.parse(b.scanned_at));
  return {
    view,
    grid,
    contact,
    fontCss,
    all,
    met,
    gaps,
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
  const top = m.gaps.slice(0, 3);
  const more = m.gaps.length - top.length;
  const note =
    edition === "full"
      ? `<div style="margin-top:6px">Contents and document control: page 02</div>`
      : `${top.length ? `<div style="margin-top:10px;color:#D3DEF2"><strong>Fix first:</strong> ${esc(top.map(title).join("; "))}.</div>` : ""}<div style="margin-top:6px;color:#D3DEF2">${more > 0 ? `${many(more, "more requirement")} to action. ` : ""}The full report from PineBrook Technologies sets out the evidence and the fixes.${esc(m.contact)}</div>`;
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
<div style="display:flex;gap:32px;font-size:13px;line-height:1.5;color:#D3DEF2">${fact("SCAN DATE", m.scanned)}${fact("REPORT DATE", m.today)}${fact("PREPARED FOR", m.site)}</div>
<div style="font-size:12px;line-height:1.5;color:#AFC0DD;margin-top:16px">Reflects information publicly visible on the website at the time of the assessment. Not legal advice or a certification of compliance. Report ID ${esc(m.id)}.</div>
<div style="font-size:12px;line-height:1.5;color:#AFC0DD">${note}</div>
</div></section>`;
}

type Sheet = { eyebrow: string; heading: string; body: string; entry?: [string, string] };

function sheet(m: Model, s: Sheet, page: number, total: number) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `<section class="page" style="padding:40px 64px 0">
<div style="display:flex;justify-content:space-between;font-size:12px;color:#5B6678;border-bottom:1px solid ${RULE};padding-bottom:10px"><span>DPDP Website Compliance Assessment</span><span>${esc(m.site)}</span></div>
<div style="margin-top:30px;font-size:12px;letter-spacing:.16em;font-weight:700;color:#1A5FD0">${s.eyebrow}</div>
<h1 style="margin:10px 0 0;font-family:${SERIF};font-weight:600;font-size:28px;line-height:1.18;letter-spacing:-.01em;color:${INK};text-wrap:balance">${esc(s.heading)}</h1>
${s.body}
<div style="position:absolute;left:64px;right:64px;bottom:36px;display:flex;justify-content:space-between;font-size:12px;color:#5B6678;border-top:1px solid ${RULE};padding-top:10px"><span>Scan of ${m.scanned} · Not legal advice or a certification of compliance</span><span style="font-weight:600;color:${INK}">${two(page)} / ${two(total)}</span></div></section>`;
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

function points(m: Model): [string, string][] {
  const inArea = (...areas: string[]) => m.gaps.filter((f) => areas.includes(f.control.category));
  const titles = (items: Finding[]) => `Not met: ${items.slice(0, 3).map(title).join("; ")}${items.length > 3 ? `; and ${items.length - 3} more` : ""}.`;
  const consent = inArea("consent_trackers");
  const children = inArea("children");
  const notice = inArea("notice");
  const rights = inArea("rights", "contact_grievance");
  const covered = new Set([...consent, ...children, ...notice, ...rights]);
  const other = m.gaps.filter((f) => !covered.has(f));
  const early = m.grid?.rows.filter((r) => r.cells.S1?.seen) ?? [];
  const tracked = consent.some((f) => f.control.id === "C-01") && early.length > 0;
  const perfect = Object.entries(m.view.report.category_scores).filter(([, score]) => score === 100).map(([key]) => DOMAIN[key]?.name ?? key);
  const declared = m.met.some((f) => f.control.category === "children") && m.view.report.children_data === "no";
  const first = m.earlier[0];
  const high = m.open.filter((f) => f.control.severity === "high").length;
  const out: [string, string][] = [];
  if (tracked) out.push(["Tracking starts before visitors agree", `${many(early.length, "tracking vendor")} loaded before any choice was made${m.banner === false ? ", and no consent banner was seen" : ""}.`]);
  else if (consent.length) out.push(["Consent controls need work", titles(consent)]);
  if (children.length) out.push(["Children’s data needs urgent attention", `${titles(children)} The Act requires a parent’s verifiable consent and bars tracking and targeted ads aimed at children.`]);
  if (!m.view.discovered_pages.policy && m.open.some((f) => f.control.id === "N-01")) out.push(["No privacy notice was found", "The scan could not find a privacy notice, so the notice checks could not be tested."]);
  if (notice.length) out.push(["The privacy notice is incomplete", titles(notice)]);
  if (rights.length) out.push(["Rights and complaint handling have gaps", titles(rights)]);
  if (other.length) out.push([`${many(other.length, "other requirement")} to action`, titles(other)]);
  if (!m.gaps.length) out.push(["The foundations are in place", perfect.length ? `${listed(perfect)} ${perfect.length === 1 ? "scores" : "each score"} 100. None of the scored checks needs action.` : "None of the scored checks needs action."]);
  out.push(["The score is only as wide as the evidence", `It is calculated on the ${many(m.scored, "check")} with a clear result. ${m.open.length ? `${many(m.open.length, "check")} ${m.open.length === 1 ? "is" : "are"} left out until confirmed, ${high} of them high priority.` : "No check is waiting to be confirmed."}`]);
  if (!tracked) out.push(m.vendors ? [`${many(m.vendors, "tracking vendor")} loaded`, `${listed(m.grid!.rows.slice(0, 5).map((r) => r.vendor))}. Page 07 shows what loaded on each visit.`] : ["No known tracking vendor was seen", `${m.banner === false ? "No consent banner appeared either. " : ""}First-party analytics endpoints cannot be detected by this check.`]);
  if (first && m.score !== null && first.overall_score !== null) out.push([m.score === first.overall_score ? "The score has not moved" : "The score has changed", `${first.overall_score} on ${shortDate(dayOf(first))}, ${m.score} now.`]);
  if (declared) out.push(["Children’s data results rest on a declaration", "It was declared when the scan started that the site does not collect children’s data. If that changes, those checks need re-assessing."]);
  out.push(["Time to act is limited", `${m.days} days remain until the obligations assessed here apply.`]);
  return out.slice(0, 5);
}

function summary(m: Model): Sheet {
  const tile = (style: string, label: string, colour: string, value: string | number, note: string) =>
    `<div style="${style};border-radius:10px;padding:14px 16px"><div style="font-size:12px;letter-spacing:.08em;color:${colour};font-weight:600">${label}</div><div style="font-weight:700;font-size:38px;line-height:1.1;margin-top:4px">${value}</div><div style="font-size:12px;margin-top:2px">${note}</div></div>`;
  const urgent = m.gaps.filter((f) => f.control.severity === "high").length;
  const bottom = m.gaps.length
    ? urgent && urgent < m.gaps.length
      ? `Fix the ${many(urgent, "high-priority item")} first, then the rest, before ${m.deadline}.`
      : `Close the ${many(m.gaps.length, "gap")} before ${m.deadline}.`
    : m.open.length
      ? `Settle the ${many(m.open.length, "open check")} before ${m.deadline}.`
      : `Keep the position current before ${m.deadline}, and scan again after any site change.`;
  const key = points(m);
  return {
    eyebrow: "EXECUTIVE SUMMARY",
    heading: headline(m),
    entry: ["Executive summary", "The result, the findings that matter and the bottom line"],
    body: `${lead(`On ${formatLongDate(m.scannedOn)} we visited ${esc(m.site)} as a first-time visitor and read the pages it links to. Of the ${m.all.length} checks, ${m.scored} returned a clear result and ${m.met.length ? `${m.met.length} of those ${m.met.length === 1 ? "is" : "are"}` : "none of those is"} met. ${many(m.open.length, "check")} could not be settled from the website, and ${m.info.length} are reported but not scored.`)}
<div style="margin-top:20px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">${tile(`background:${INK};color:#FFFFFF`, "SCORE", "#8DB8FF", m.score ?? "–", esc(m.band))}${tile("background:#E3F4EA", "MET", "#0F6232", m.met.length, "In place on the site")}${tile(PANEL, "TO ACTION", "#8F1D17", m.gaps.length, "Known gaps")}${tile("background:#FFF1DC", "TO CONFIRM", "#8A4A00", m.open.length, "Not scored yet")}</div>
${h2(`${["One finding", "Two findings", "Three findings", "Four findings", "Five findings"][key.length - 1]} that ${key.length === 1 ? "matters" : "matter"}`)}<div style="margin-top:10px">${join(key, ([name, text], i) => `<div style="display:flex;gap:14px;padding:9px 0;border-top:1px solid ${RULE}"><div style="flex:none;width:28px;height:28px;border-radius:14px;background:${INK};color:#FFFFFF;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center">${i + 1}</div><div><div style="font-size:15px;font-weight:600;color:${INK}">${esc(name)}</div><div style="font-size:13.5px;line-height:1.5;color:${BODY};margin-top:3px;${clamp(3)}">${esc(text)}</div></div></div>`)}</div>
<div style="margin-top:16px;background:${INK};color:#FFFFFF;border-radius:12px;padding:14px 22px;display:flex;gap:20px;align-items:center"><div style="flex:none;text-align:center;padding-right:20px;border-right:1px solid #3A5384"><div style="font-weight:700;font-size:38px;line-height:1;color:#8DB8FF">${m.days}</div><div style="font-size:12px;color:#D3DEF2;margin-top:4px">days left</div></div><div style="font-size:14px;line-height:1.55;color:#E6EDFA"><strong style="color:#FFFFFF">Bottom line.</strong> ${bottom}</div></div>`,
  };
}

function scorePage(m: Model): Sheet {
  const counted = (status: Status) => m.all.filter((f) => f.result.status === status).length;
  const key = (status: Status, about: string) =>
    !counted(status) ? "" : `<div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:none;width:22px;height:22px;border-radius:5px;box-sizing:border-box;margin-top:2px;${LOOK[status].square}"></div><div><div style="font-size:14px;font-weight:600"><span style="font-size:20px;font-weight:700;margin-right:6px">${counted(status)}</span>${LOOK[status].label}</div><div style="font-size:12.5px;line-height:1.45;color:${QUIET}">${about}</div></div></div>`;
  const assessable = m.all.length - m.info.length;
  const bar = (name: string, note: string, value: number, colour: string) =>
    `<div style="display:flex;align-items:center;gap:14px"><div style="flex:none;width:168px;font-size:13px;line-height:1.35;color:${BODY}"><strong>${name}</strong><br>${note}</div><div style="flex:1"><div style="width:${Math.max(8, Math.round((100 * value) / Math.max(1, m.all.length)))}%;height:34px;background:${colour};border-radius:6px;display:flex;align-items:center;padding-left:12px;box-sizing:border-box;color:#FFFFFF;font-weight:700;font-size:18px">${value}</div></div></div>`;
  const box = (style: string, colour: string, name: string, text: string) =>
    `<div style="${style};border-radius:10px;padding:14px 16px"><div style="font-size:12px;letter-spacing:.08em;font-weight:700;color:${colour}">${name}</div><div style="font-size:13px;line-height:1.5;margin-top:6px">${text}</div></div>`;
  return {
    eyebrow: "SCORE AT A GLANCE",
    heading: `${m.scored} of the ${assessable} assessable checks are scored, and ${m.met.length ? `${m.met.length} ${m.met.length === 1 ? "is" : "are"}` : "none is"} met.`,
    entry: ["Score at a glance", `How the ${m.all.length} checks split into met, open and observation`],
    body: `${lead("Each segment of the ring is one requirement, grouped by domain and read clockwise from the top.")}
<div style="margin-top:22px;display:flex;gap:34px;align-items:center"><div style="position:relative;flex:none;width:300px;height:300px">${ring(m, 300, "#FFFFFF")}${centred(`<div style="font-weight:700;font-size:76px;line-height:1;color:${INK}">${m.score ?? "–"}</div><div style="font-size:12px;color:${QUIET};margin-top:6px">out of 100</div><div style="font-size:14px;font-weight:700;margin-top:3px">${esc(m.band)}</div>`)}</div>
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:14px">${key("PASS", "The requirement is in place on the website.")}${key("GAP", "The requirement is not met on the website yet.")}${key("UNCLEAR", "Could not be seen on the website, so it is not scored.")}${key("NOT_ASSESSABLE", "Depends on internal processes or pages we could not see.")}${key("INFO", "For your information. It is not scored.")}</div></div>
${h2(`From ${m.all.length} checks to the score`, 28)}<div style="margin-top:14px;display:flex;flex-direction:column;gap:10px">${bar("All checks", "across the domains", m.all.length, INK)}${bar("Assessable", `${many(m.info.length, "observation")} set aside`, assessable, "#1B3A6B")}${bar("Scored", "clear result", m.scored, "#137A3F")}</div>
${source(`${m.score === null ? "" : "The score weights checks and domains by importance, so it is not the share of checks met. "}Evidence coverage of assessable checks: ${m.scored} of ${assessable}. Source: website scan, ${m.scanned}.`)}
<div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${box("background:#E3F4EA", "#0F6232", "SCORED", `${many(m.scored, "check")} with a clear result: ${m.met.length} met, ${m.gaps.length} to action.`)}${box("background:#FFF1DC", "#8A4A00", "LEFT OUT UNTIL CHECKED", `${many(m.open.length, "check")} we could not settle. They count once confirmed.`)}${box("background:#ECEAFB", "#3A2E92", "REPORTED ONLY", `${many(m.info.length, "observation")}, shared for information.`)}</div>`,
  };
}

function domainPage(m: Model): Sheet {
  const notApplicable = new Set(m.view.report.not_applicable_categories ?? []);
  const rows = m.view.category_order
    .map((key) => ({ key, items: m.all.filter((f) => f.control.category === key), score: m.view.report.category_scores[key] ?? null }))
    .filter((d) => d.items.length);
  const tag = (style: string, text: string) => `<div style="display:inline-block;${style};font-size:12px;font-weight:600;border-radius:12px;padding:4px 10px">${text}</div>`;
  const measure = (d: (typeof rows)[number]) => {
    if (d.items.every((f) => f.result.status === "INFO")) return tag("background:#ECEAFB;color:#3A2E92", "Reported only");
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
  const legend = join((Object.keys(LOOK) as Status[]).filter((status) => m.all.some((f) => f.result.status === status)), (status) => `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:3px;box-sizing:border-box;${LOOK[status].square}"></span>${LOOK[status].label}</span>`);
  return {
    eyebrow: "DOMAIN SCORECARD",
    heading: !scored.length
      ? "No domain could be scored."
      : zero.length
        ? `${listed(zero)} ${zero.length === 1 ? "scores" : "score"} zero.`
        : full === scored.length
          ? "Every scored domain scores 100."
          : `${nameOf(weakest.key)} is the weakest domain, at ${Math.round(weakest.score!)}.`,
    entry: ["Domain scorecard", "Each domain’s status, check by check"],
    body: `${lead("High-priority items carry more weight in a domain’s score. Each square is one check, in ID order.")}
<div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:16px;font-size:12px;color:${BODY}">${legend}</div>
<div style="margin-top:10px;border-top:2px solid ${INK}">${join(rows, (d) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 156px 112px;gap:18px;padding:9px 0;border-bottom:1px solid ${RULE};align-items:center"><div><div style="font-size:15px;font-weight:600;color:${INK}">${esc(DOMAIN[d.key]?.name ?? d.key)}</div><div style="font-size:12px;font-weight:600;color:${BODY};margin-top:2px">${tally(d.items)}</div><div style="font-size:12.5px;line-height:1.45;color:${QUIET};margin-top:4px">${esc(DOMAIN[d.key]?.covers ?? "")}</div></div><div style="display:flex;gap:3px;flex-wrap:wrap">${join(d.items, (f) => `<div style="width:16px;height:16px;border-radius:3px;box-sizing:border-box;${LOOK[f.result.status].square}"></div>`)}</div><div>${measure(d)}</div></div>`)}</div>
${source(`Source: website scan of ${m.scanned}. Scores are per domain, from the scan’s check results.`)}`,
  };
}

function openPages(m: Model): Sheet[] {
  const consentOnly = m.open.every((f) => f.control.category === "consent_trackers");
  const matrix = SEVERITIES.map((severity) => ({ severity, items: m.open.filter((f) => f.control.severity === severity) })).filter((r) => r.items.length);
  const columns = (["UNCLEAR", "NOT_ASSESSABLE"] as const).filter((status) => m.open.some((f) => f.result.status === status));
  const cell = (items: Finding[]) =>
    `<div style="${PANEL};border-radius:8px;padding:8px 10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span style="font-weight:700;font-size:22px;color:${INK};margin-right:6px">${items.length}</span>${join(items, (f) => `<span style="background:#FFFFFF;border:1.4px solid #A85A00;border-radius:5px;font-size:12px;font-weight:600;padding:2px 6px">${f.control.id}</span>`)}</div>`;
  const grid = matrix.length
    ? `<div style="margin-top:18px;display:grid;grid-template-columns:90px repeat(${columns.length},minmax(0,1fr));gap:8px"><div></div>${join(columns, (status) => `<div style="font-size:12px;font-weight:600;color:${QUIET}">${LOOK[status].label}</div>`)}${join(matrix, (r) => `<div style="display:flex;align-items:center;font-size:12px">${chip(r.severity)}&nbsp;· ${r.items.length}</div>${join(columns, (status) => cell(r.items.filter((f) => f.result.status === status)))}`)}</div>`
    : "";
  const rows = (items: Finding[]) =>
    table(
      [["ID", 8], ["CHECK", 24], ["PRIORITY", 17], ["WHAT GOOD LOOKS LIKE", 34], ["LAW", 17]],
      join(items, (f) => `<tr><th scope="row">${f.control.id}</th><td style="font-weight:600"><div style="${clamp(3)}">${esc(title(f))}</div></td><td>${chip(f.control.severity)}<div style="margin-top:4px">${LOOK[f.result.status].label}</div></td><td>${esc(checkCopy(f.control.id, f.control.title).todo || f.control.fix)}</td><td>${esc(law(f.control.references))}</td></tr>`),
    );
  const name = consentOnly && m.open.length ? "consent check" : "check";
  const heading = m.open.length ? `${many(m.open.length, name)} could not be tested and ${m.open.length === 1 ? "needs" : "need"} your confirmation.` : "No check is waiting for your confirmation.";
  const intro = lead(!m.open.length ? "Every assessable check returned a clear result on this scan." : consentOnly && m.banner === false ? "No consent banner was found, so there was nothing to test these checks against. They are open, not failed." : "These checks are open because they could not be tested from the website, not because they failed.");
  const parts = chunk(m.open, matrix.length > 2 ? 6 : 7, 10);
  return (parts.length ? parts : [[]]).map((items, i) => ({
    eyebrow: "CHECKS TO CONFIRM",
    heading: i ? "Checks to confirm, continued." : heading,
    entry: i ? undefined : ["Checks to confirm", `${many(m.open.length, "open check")} and what each needs to show`],
    body: `${i ? "" : intro + grid}${items.length ? rows(items) + source(`Open checks by priority. Source: website scan of ${m.scanned}.`) : ""}`,
  }));
}

function evidencePage(m: Model): Sheet {
  const visits = [
    ["S1", "VISIT 1 · NO CHOICE MADE", "Before any choice was made."],
    ["S2", "VISIT 2 · ACCEPT", m.banner ? "After accepting the banner." : "There was no banner to accept."],
    ["S3", "VISIT 3 · REJECT", m.banner ? "After rejecting the banner." : "There was no banner to reject."],
  ] as const;
  const card = ([scenario, name, about]: (typeof visits)[number]) => {
    const seen = m.grid?.rows.filter((r) => r.cells[scenario]?.seen).length;
    const recorded = Boolean(seen) || m.view.scenarios.some((s) => s.scenario === scenario && s.banner_found !== null);
    const n = recorded ? seen : undefined;
    const note = m.grid && !recorded ? "This visit was not recorded." : about;
    return `<div style="${PANEL};padding:14px 16px"><div style="font-size:12px;letter-spacing:.08em;font-weight:700;color:#1A5FD0">${name}</div><div style="font-weight:700;font-size:44px;line-height:1.05;color:${n === undefined ? QUIET : n ? "#8F1D17" : "#0F6232"};margin-top:8px">${n ?? "–"}</div><div style="font-size:12px;font-weight:600">vendors</div><div style="font-size:12.5px;line-height:1.45;color:${QUIET};margin-top:6px">${note}</div></div>`;
  };
  const fact = (name: string, value: string, note: string) =>
    `<div style="border:1px solid ${RULE};border-radius:10px;padding:11px 14px"><div style="font-size:12px;color:${QUIET}">${name}</div><div style="font-size:15px;font-weight:700;margin-top:2px">${value}</div><div style="font-size:12px;color:${QUIET};margin-top:2px">${note}</div></div>`;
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
  const names = m.grid?.rows.map((r) => r.vendor) ?? [];
  const early = m.grid?.rows.filter((r) => r.cells.S1?.seen).length ?? 0;
  const contact = m.all.find((f) => f.control.id === "G-01")?.result.status;
  const trend = m.earlier.length > 0;
  const listing = (m.grid?.rows ?? []).slice(0, 12);
  const vendorTable = listing.length
    ? `${h2("What loaded, vendor by vendor", 22)}${table(
        [["VENDOR", 30], ["CATEGORY", 25], ["NO CHOICE", 15], ["ACCEPT", 15], ["REJECT", 15]],
        join(listing, (r) => `<tr><th scope="row">${esc(r.vendor)}</th><td>${esc(cap(r.category.replace(/[-_]/g, " ")))}</td>${join(["S1", "S2", "S3"] as const, (visit) => `<td>${r.cells[visit]?.seen ? "Loaded" : "–"}</td>`)}</tr>`),
      )}${source(`${m.vendors > listing.length ? `${m.vendors - listing.length} more not listed. ` : ""}This is the first scan on record, so there is no trend to show yet. Source: website scan of ${m.scanned}.`)}`
    : source("This is the first scan on record for this site, so there is no trend to show yet.");
  return {
    eyebrow: trend ? "SITE EVIDENCE AND TREND" : "SITE EVIDENCE",
    heading: early ? `${many(early, "tracking vendor")} loaded before visitors made any choice.` : m.vendors ? `${many(m.vendors, "tracking vendor")} loaded across the visits.` : "No known tracker loaded on any visit.",
    entry: trend ? ["Site evidence and trend", "Visits, vendors seen and the score over time"] : ["Site evidence", "Visits and the tracking vendors seen on each"],
    body: `${lead("We visit as a first-time visitor three times: once making no choice, once accepting the cookie banner and once rejecting it.")}
${h2("Tracking vendors that loaded, by visit", 22)}<div style="margin-top:12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${join(visits, card)}</div>
${trend && names.length ? source(`<span style="${clamp(3)}">Seen: ${esc(names.join(", "))}.</span>`) : ""}
<div style="margin-top:12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${fact("Cookie banner", m.banner === null ? "Unknown" : m.banner ? "Seen" : "Not seen", "Across the visits")}${fact("Privacy notice", pages.policy ? "Found" : "Not found", "Read for notice and rights")}${fact("Privacy contact", contact === "PASS" ? "Published" : contact === "GAP" ? "Not published" : "Not confirmed", pages.grievance || pages.contact ? "A contact page was read" : "No separate contact page found")}</div>
${trend ? `<div style="margin-top:22px;display:flex;gap:30px;align-items:flex-start"><div style="flex:none;width:360px">${h2("Score over time", 0)}${runs.every((r) => r.score === null) ? source("No scan of this site has a score to plot yet.") : `<div style="margin-top:14px;border-bottom:2px solid ${INK};height:150px;display:flex;align-items:flex-end;justify-content:space-around">${bars}</div><div style="margin-top:6px;display:flex;justify-content:space-around;font-size:12px;color:${QUIET};text-align:center">${join(runs, (r) => `<div style="width:52px">${r.label}</div>`)}</div>`}</div><div style="flex:1;min-width:0">${h2("Change since last scan", 0)}${change}</div></div>` : vendorTable}`,
  };
}

function roadmapPage(m: Model): Sheet {
  const unverified = (severities: Severity[]) => m.open.filter((f) => severities.includes(f.control.severity));
  const high = unverified(["high"]);
  const rest = unverified(["medium", "low"]);
  const tile = (style: string, colour: string, n: number, name: string, note: string) =>
    `<div style="${style};border-radius:10px;padding:12px 16px"><div style="font-weight:700;font-size:32px;line-height:1;color:${colour}">${n}</div><div style="font-size:13px;font-weight:600;margin-top:6px">${name}</div><div style="font-size:12px;line-height:1.4;margin-top:2px">${note}</div></div>`;
  const span = Math.max(0, Date.parse(DEADLINE) - m.now.getTime());
  const weights = [41, 43, 31, 28];
  const at = (share: number) => m.now.getTime() + (span * share) / 143;
  const phases = [
    ["Confirm", m.gaps.some((f) => f.control.id === "C-01") ? ["Stop non-essential tags loading before consent.", "Agree an owner for each gap.", "Confirm the open checks."] : m.gaps.length ? ["Agree an owner for each gap.", "Confirm the open checks.", "List every tag, pixel and form that asks for consent."] : ["List every tag, pixel and analytics tool.", "List each form that asks for optional consent.", "Confirm the open checks."]],
    ["Implement", m.gaps.length ? ["Fix the high-priority gaps first.", "Then close the rest.", "Update the privacy notice where needed."] : ["Make any change the confirmations call for.", "Add a persistent way to withdraw consent.", "Record decisions and their evidence."]],
    ["Verify", ["Scan the site again.", "Record each confirmed check.", "Review findings with legal counsel."]],
    ["Sustain", ["Keep a buffer for late fixes.", "Scan after every site or tag change.", "Keep declarations current."]],
  ] as const;
  const starts = weights.map((_, i) => weights.slice(0, i).reduce((a, b) => a + b, 0));
  return {
    eyebrow: "RISK VIEW AND ROADMAP",
    heading: m.gaps.length
      ? `${many(m.gaps.length, "known gap")} to close before ${m.deadline}.`
      : `No known gaps${m.open.length ? `, and ${many(m.open.length, "check")} to confirm` : ""} before ${m.deadline}.`,
    entry: ["Risk view and roadmap", `Known gaps and the path to ${m.deadline}`],
    body: `<div style="margin-top:16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${tile(PANEL, m.gaps.length ? "#8F1D17" : "#0F6232", m.gaps.length, "Known gaps", "Confirmed failures on scored checks")}${tile("background:#FBE4E2", "#8F1D17", high.length, "Unverified, high priority", high.map((f) => f.control.id).join(", ") || "None")}${tile("background:#FFF1DC", "#8A4A00", rest.length, "Unverified, other", rest.map((f) => f.control.id).join(", ") || "None")}</div>
${h2(`Suggested path to ${m.deadline}`, 24)}<div style="margin-top:14px;display:flex;justify-content:space-between;font-size:12px;font-weight:600"><span>Today · ${m.today}</span><span>DPDP Rules obligations apply · ${m.deadline}</span></div>
<div style="margin-top:6px;display:flex;gap:3px;height:40px">${join(phases, ([name], i) => `<div style="flex:${weights[i]} 1 0%;background:${[INK, "#1B3A6B", "#2F5597", "#3E65AE"][i]};display:flex;align-items:center;padding-left:12px;color:#FFFFFF;font-size:13px;font-weight:700">${i + 1} ${name}</div>`)}</div>
<div style="margin-top:6px;display:flex;gap:3px;font-size:12px;color:${QUIET}">${join(weights, (weight, i) => `<div style="flex:${weight} 1 0%">${dayMonth(at(starts[i]))} – ${dayMonth(at(starts[i] + weight))}</div>`)}</div>
<div style="margin-top:18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${join(phases, ([name, steps], i) => `<div style="border:1px solid ${RULE};border-radius:10px;padding:11px 16px"><div style="font-size:15px;font-weight:700;color:${INK}"><span style="color:#1A5FD0;margin-right:6px">${i + 1}</span>${name}</div><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px;line-height:1.45;color:${BODY}">${join(steps, (step) => `<li>${step}</li>`)}</ul></div>`)}</div>
${source(`Phase dates are suggested sequencing over the ${m.days} days left. The only fixed date is ${m.deadline}.`)}`,
  };
}

function fixPages(m: Model): Sheet[] {
  const norm = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  const blocks = m.gaps.map((f, i) => {
    const copy = checkCopy(f.control.id, f.control.title);
    const issue = copy.issue || found(f);
    const seen = copy.hideFinding || !copy.issue ? "" : found(f);
    const lines = (
      [
        ["Issue", issue],
        ["Observed", norm(issue).includes(norm(seen)) || norm(seen).includes(norm(issue)) ? "" : seen],
        ["Why it matters", copy.why ?? ""],
        ["Fix", copy.todo || f.control.fix],
        ["Sample wording", copy.sample ?? ""],
      ] as const
    ).filter(([, text]) => text);
    const height = 85 + lines.reduce((sum, [label, text]) => sum + 6 + 18.2 * Math.ceil((label.length + text.length + 2) / 104), 0);
    const html = `<div style="margin-top:14px;border:1px solid ${RULE};border-radius:10px;padding:12px 16px"><div style="display:flex;justify-content:space-between;gap:12px"><div style="font-size:15px;font-weight:700;color:${INK}">${i + 1}. ${esc(copy.title)}</div><div style="flex:none;font-size:12px">${chip(f.control.severity)}</div></div>${join(lines, ([label, text]) => `<div style="margin-top:6px;font-size:12.5px;line-height:1.45;color:${BODY};overflow-wrap:anywhere"><strong>${label}:</strong> ${esc(text)}</div>`)}<div style="margin-top:6px;font-size:12px;color:${QUIET}">${esc(f.control.id)} · ${esc(law(f.control.references))}</div></div>`;
    return { html, height };
  });
  const parts: string[] = [];
  let used = 0;
  for (const block of blocks) {
    if (!parts.length || used + block.height > 885) {
      parts.push("");
      used = 0;
    }
    parts[parts.length - 1] += block.html;
    used += block.height;
  }
  return parts.map((body, page) => ({
    eyebrow: "REMEDIATION PLAN",
    heading: page ? "Remediation plan, continued." : `How to close the ${many(m.gaps.length, "gap")}, highest priority first.`,
    entry: page ? undefined : ["Remediation plan", "Each gap with what we found and how to fix it"],
    body,
  }));
}

function registerPages(m: Model): Sheet[] {
  const parts = chunk(m.met, 11);
  if (!parts.length) parts.push([]);
  if (m.info.length && parts.at(-1)!.length > 7) parts.push([]);
  const observed = m.info.length
    ? `${h2("Observations, reported but not scored", 24)}${table(
        [["ID", 8], ["OBSERVATION", 24], ["WHAT WE SAW", 68]],
        join(m.info, (f) => `<tr><th scope="row" style="color:#3A2E92">${f.control.id}</th><td style="font-weight:600">${esc(title(f))}</td><td style="overflow-wrap:anywhere">${esc(found(f))}</td></tr>`),
      )}`
    : "";
  return parts.map((items, i) => ({
    eyebrow: "APPENDIX A",
    heading: i ? "Evidence register, continued." : !m.scored ? "No requirement could be scored." : m.met.length ? `${m.met.length} of ${many(m.scored, "scored requirement")} ${m.met.length === 1 ? "is" : "are"} met.` : `None of the ${many(m.scored, "scored requirement")} is met yet.`,
    entry: i ? undefined : ["Appendix A: evidence register", "Requirements met and observations, with what we saw"],
    body: `${
      items.length
        ? `${table(
            [["ID", 8], ["REQUIREMENT", 24], ["WHAT WE FOUND", 48], ["LAW", 20]],
            join(items, (f) => `<tr><th scope="row" style="color:#0F6232">${f.control.id}</th><td style="font-weight:600">${esc(title(f))}</td><td style="overflow-wrap:anywhere">${esc(found(f))}</td><td>${esc(law(f.control.references))}</td></tr>`),
          )}${source(`All rows are Met. Findings are condensed from the scan’s evidence notes. Source: website scan of ${m.scanned}.`)}`
        : i
          ? ""
          : lead("No requirement was confirmed as met on this scan.")
    }${i === parts.length - 1 ? observed : ""}`,
  }));
}

function methodPage(m: Model): Sheet {
  const visit = (n: number, name: string, note: string) =>
    `<div style="${PANEL};padding:12px 14px"><div style="font-weight:700;font-size:26px;line-height:1;color:#1A5FD0">${n}</div><div style="font-size:14px;font-weight:700;margin-top:6px">${name}</div><div style="font-size:12px;line-height:1.45;color:${QUIET};margin-top:2px">${note}</div></div>`;
  const row = (label: string, value: string) => `<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid ${RULE}"><div style="flex:none;width:92px;color:${QUIET}">${label}</div><div style="font-weight:600;overflow-wrap:anywhere">${esc(value)}</div></div>`;
  const pages = Object.entries(m.view.discovered_pages).slice(0, 4);
  const kids = m.view.report.children_data;
  const visits = m.view.scenarios.filter((s) => s.banner_found !== null).length || 3;
  const made = `The scan made ${["one visit", "two visits", "three visits"][visits - 1]}`;
  return {
    eyebrow: "APPENDIX B",
    heading: pages.length ? `${made} and read ${many(pages.length, "linked page")}.` : `${made} and found no policy or contact page.`,
    entry: ["Appendix B: method and scope", "How the site was assessed, its limits and the terms used"],
    body: `${h2("How the site was assessed", 14)}<div style="margin-top:12px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${visit(1, "Ignore", "First-time visit; any cookie banner left alone.")}${visit(2, "Accept", "Second visit; the banner accepted if present.")}${visit(3, "Reject", "Third visit; the banner rejected if present.")}${visit(4, "Read", "Linked notice and contact pages read.")}</div>
<div style="margin-top:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;font-size:12.5px;line-height:1.45"><div>${h2("Scan details", 0)}<div style="margin-top:8px;border-top:2px solid ${INK}">${row("Site", m.site)}${row("Scanned", m.scanned)}${row("Previous scan", m.previous ? shortDate(dayOf(m.previous)) : "None on record")}${row("Children’s data", kids === "no" ? "Declared not collected" : kids === "yes" ? "Declared collected" : "Not declared")}</div></div><div>${h2("Pages read", 0)}<div style="margin-top:8px;border-top:2px solid ${INK}">${pages.length ? join(pages, ([kind, url]) => `<div style="padding:8px 0;border-bottom:1px solid ${RULE}"><div style="color:${QUIET}">${esc(kind === "policy" ? "Privacy notice" : `${cap(kind.replaceAll("_", " "))} page`)}</div><div style="font-weight:600;color:#1A5FD0;overflow-wrap:anywhere;${clamp(2)}">${esc(url)}</div></div>`) : source("No policy or contact page was found.")}</div></div></div>
${h2("Scope and limits to keep in mind", 16)}<ul style="margin:6px 0 0;padding-left:20px;font-size:12.5px;line-height:1.45;color:${BODY}"><li>The score covers only checks with a clear result. High-priority items weigh more within a domain.</li><li>The tracker check matches known third-party services. First-party analytics endpoints are not detected.</li><li>Notice checks look for required content. They do not judge legal sufficiency or drafting quality.</li><li>Internal systems, contracts, staff processes and backend security were not assessed.</li></ul>
${h2("Terms used", 14)}<div style="margin-top:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 28px;font-size:12.5px;line-height:1.45;color:${BODY}"><div><strong>Data Fiduciary.</strong> The organisation that decides why and how personal data is processed.</div><div><strong>Data Principal.</strong> The individual whose personal data it is, such as a website visitor.</div><div><strong>DPO.</strong> Data Protection Officer, or another person authorised to answer data questions.</div><div><strong>Board.</strong> The Data Protection Board of India, where complaints can be made.</div></div>
<div style="margin-top:14px;background:${INK};color:#E6EDFA;border-radius:10px;padding:12px 18px;font-size:12.5px;line-height:1.55"><strong style="color:#FFFFFF">Important.</strong> This assessment reflects information publicly visible on the website at the time of the assessment. It is not legal advice or a certification of compliance. Please review the findings with your legal counsel.</div>`,
  };
}

export function reportHtml(data: ReportData, edition: Edition) {
  const m = model(data);
  let pages = cover(m, edition);
  if (edition === "full") {
    const sheets = [summary(m), scorePage(m), domainPage(m), ...openPages(m), evidencePage(m), roadmapPage(m), ...fixPages(m), ...registerPages(m), methodPage(m)];
    const all = [contents(m, sheets), ...sheets];
    pages += join(all, (s, i) => sheet(m, s, i + 2, all.length + 1));
  }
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
.t tbody tr:last-child td,.t tbody tr:last-child th{border-bottom:2px solid ${INK}}
</style></head><body>${pages}</body></html>`;
}
