import { AREAS, CATEGORY, type ControlDefinition, type ControlResult, type ReportView, type ScanSummary, type Severity, type Status, type TrackerGrid } from "./types";

// What a scan report's results page shows, worked out from the scanner's report: the scorecard by
// domain, the action plan, what the site showed on each visit and what changed since the last scan.
// The page is laid out like the scanner's own results page, so it prints the same way.

/** What each result means, as the legend says it. */
export const RESULT_MEANING: Record<Status, string> = {
  GAP: "The requirement is not met on the website yet.",
  PASS: "The requirement is in place on the website.",
  UNCLEAR: "This couldn't be seen on the website, so it isn't scored. Please confirm it.",
  NOT_ASSESSABLE: "This depends on internal processes or pages we couldn't see. Please confirm it.",
  INFO: "For your information. It isn't scored.",
};

const STATUS_RANK: Record<Status, number> = { GAP: 0, UNCLEAR: 1, NOT_ASSESSABLE: 2, PASS: 3, INFO: 4 };
const SEVERITY_RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
export const SEVERITY_NAME: Record<Severity, string> = { high: "High priority", medium: "Medium priority", low: "Low priority" };

/** Results that wait on the person: the scan could not settle them, so they are left out of the score. */
export const isToCheck = (status: Status) => status === "UNCLEAR" || status === "NOT_ASSESSABLE";

/** The one line under each domain's name, as in the scanner's results page. */
const DOMAIN_NOTE: Record<string, string> = {
  consent_trackers: "Whether visitors are asked before analytics and advertising tags run, and whether a refusal is respected.",
  notice: "Whether the privacy notice is easy to find and tells people what is collected, why, and how to withdraw consent.",
  contact_grievance: "Whether people can reach someone about their data and know how to raise a complaint.",
  rights: "Whether people are told how to access, correct or erase their data, or nominate someone.",
  children: "Whether data from anyone under 18 is collected only with a parent's verifiable consent.",
  informational: "Security and third-party observations, such as HTTPS and outside services. Reported, not scored.",
  retention: "Whether the site says how long it keeps personal data. Reported, not scored.",
};

export type Entry = {
  id: string;
  title: string;
  severity: Severity;
  status: Status;
  domain: string;
  result: ControlResult;
  control: ControlDefinition | undefined;
};

/** How a domain's score reads: a number, left out because nothing applies, left out because nothing could be settled, or reported only. */
export type DomainMode = "score" | "na" | "unscored" | "reported";

export type Domain = {
  key: string;
  name: string;
  note: string;
  entries: Entry[];
  score: number | null;
  mode: DomainMode;
  counts: { gap: number; met: number; check: number; info: number };
};

export const domainName = (key: string) => CATEGORY[key] ?? AREAS.find((area) => area.key === key)?.name ?? key;

/** Gaps first, then what could not be settled, then what is met; within each, the most serious first. */
export function sortEntries(entries: Entry[]) {
  return [...entries].sort(
    (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || a.id.localeCompare(b.id),
  );
}

const domainRank = (key: string) => {
  const index = AREAS.findIndex((area) => area.key === key);
  return index === -1 ? AREAS.length : index;
};

/** Most serious first, then in the order of the domains: the order of the action plan. */
export const bySeverity = (a: Entry, b: Entry) =>
  SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || domainRank(a.domain) - domainRank(b.domain) || a.id.localeCompare(b.id);

export function entriesOf(view: ReportView): Entry[] {
  return view.report.results.map((result) => {
    const control = view.controls[result.control_id];
    return {
      id: result.control_id,
      title: control?.title ?? result.control_id,
      severity: control?.severity ?? "low",
      status: result.status,
      domain: control?.category ?? "other",
      result,
      control,
    };
  });
}

export function domainsOf(view: ReportView, entries: Entry[]): Domain[] {
  const keys = [...AREAS.map((area) => area.key), ...view.category_order, ...entries.map((entry) => entry.domain)];
  return [...new Set(keys)]
    .map((key) => {
      const own = sortEntries(entries.filter((entry) => entry.domain === key));
      const count = (...statuses: Status[]) => own.filter((entry) => statuses.includes(entry.status)).length;
      const score = view.report.category_scores[key] ?? null;
      const reported = own.length > 0 && own.every((entry) => entry.status === "INFO");
      const mode: DomainMode = reported
        ? "reported"
        : view.report.not_applicable_categories?.includes(key)
          ? "na"
          : score === null
            ? "unscored"
            : "score";
      return {
        key,
        name: domainName(key),
        note: DOMAIN_NOTE[key] ?? "",
        entries: own,
        score,
        mode,
        counts: { gap: count("GAP"), met: count("PASS"), check: count("UNCLEAR", "NOT_ASSESSABLE"), info: count("INFO") },
      };
    })
    .filter((domain) => domain.entries.length);
}

export function countsOf(entries: Entry[]) {
  const counts: Record<Status, number> = { GAP: 0, PASS: 0, UNCLEAR: 0, NOT_ASSESSABLE: 0, INFO: 0 };
  for (const entry of entries) counts[entry.status] += 1;
  return counts;
}

/** The sentence under the band, for each band the scanner names. */
export function bandNote(band: string, score: number | null) {
  if (score === null) return "Not enough could be assessed from the website to give a score. Confirm the items below.";
  if (/largely/i.test(band)) return "Most of what we could assess is already in place. Close the remaining items and confirm the rest.";
  if (/partial/i.test(band)) return "Some requirements are in place. Close the gaps and confirm the rest.";
  return "Many requirements are not in place yet. Start with the high-priority items, then confirm the rest.";
}

/** The date the DPDP Rules' main obligations apply from. */
export const RULES_FROM = { year: 2027, month: 5, day: 13 };
export const RULES_FROM_TEXT = "13 May 2027";

/** Whole days from today, in the display time zone, to the date the Rules apply. Never below zero. */
export function daysLeft(zone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(now);
  const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
  const today = Date.UTC(part("year"), part("month") - 1, part("day"));
  return Math.max(0, Math.round((Date.UTC(RULES_FROM.year, RULES_FROM.month - 1, RULES_FROM.day) - today) / 86_400_000));
}

/** "DPDP Act s.6(1)" to "s.6(1)", "DPDP Rules r.3(c)" to "Rule 3(c)", as the law is cited on the page. */
export function shortRef(ref: string) {
  const rules = /rules/i.test(ref);
  const body = ref.replace(/^\s*DPDP\s+(?:Act|Rules)\s*[,:]?\s*/i, "").trim();
  if (/^r(?:ule)?[\s.]/i.test(body)) return body.replace(/^r(?:ule)?[\s.]\s*/i, "Rule ");
  return rules && /^\d/.test(body) ? `Rule ${body}` : body;
}

/** The first discovered page whose name matches, as the scanner names them. */
function pageOf(view: ReportView, pattern: RegExp) {
  return Object.entries(view.discovered_pages).find(([kind]) => pattern.test(kind))?.[1] ?? null;
}
export const noticePage = (view: ReportView) => pageOf(view, /policy|privacy|notice/i);
export const contactPage = (view: ReportView) => pageOf(view, /grievance|contact|complaint/i);

export type Found = { key: string; title: string; note: string; value: string; tone: "ok" | "none" | "unknown" };

/** What a first-time visitor saw on each of the three visits. */
export function foundOnSite(view: ReportView, trackers: TrackerGrid | null): Found[] {
  const visit = (id: "S1" | "S2" | "S3") => view.scenarios.find((scenario) => scenario.scenario === id);
  const banners = view.scenarios.map((scenario) => scenario.banner_found);
  const seen = banners.some((found) => found === true);
  const known = banners.some((found) => found !== null);
  const vendors = (id: "S1" | "S2" | "S3") => (trackers ? trackers.rows.filter((row) => row.cells[id]?.seen).length : null);
  const count = (n: number | null) => (n === null ? "Not available" : `${n} ${n === 1 ? "vendor" : "vendors"}`);
  const bannerless = (id: "S2" | "S3") => visit(id)?.banner_found === false || (!seen && known);
  const trackerTone = (n: number | null): Found["tone"] => (n === null ? "unknown" : n === 0 ? "ok" : "none");
  const [one, two, three] = [vendors("S1"), vendors("S2"), vendors("S3")];
  const notice = noticePage(view);
  const contact = contactPage(view);
  return [
    {
      key: "banner",
      title: "Cookie banner",
      value: seen ? "Seen" : known ? "Not seen" : "Not known",
      note: seen ? "A consent banner appeared." : known ? "No consent banner appeared on any visit." : "The scan could not tell whether a banner appeared.",
      tone: seen ? "ok" : known ? "none" : "unknown",
    },
    {
      key: "notice",
      title: "Privacy notice",
      value: notice ? "Found" : "Not found",
      note: notice ? "We read it for the notice and rights checks." : "No privacy notice was found to read.",
      tone: notice ? "ok" : "none",
    },
    {
      key: "contact",
      title: "Grievance or contact page",
      value: contact ? "Found" : "Not found",
      note: contact ? "We read it for the contact and complaint checks." : "No grievance or contact page was found to read.",
      tone: contact ? "ok" : "none",
    },
    {
      key: "s1",
      title: "Trackers before any choice",
      value: count(one),
      note: "Known tracking vendors that loaded on the first visit, before any choice was made.",
      tone: trackerTone(one),
    },
    {
      key: "s2",
      title: "Trackers on a repeat visit",
      value: count(two),
      note: bannerless("S2") ? "There was no banner to accept, so this is a second visit." : "Known tracking vendors that loaded after the banner was accepted.",
      tone: bannerless("S2") ? "unknown" : trackerTone(two),
    },
    {
      key: "s3",
      title: "Trackers on a third visit",
      value: count(three),
      note: bannerless("S3") ? "There was no banner to reject, so this is a third visit." : "Known tracking vendors that loaded after the banner was rejected.",
      tone: trackerTone(three),
    },
  ];
}

export type Change = {
  at: string;
  score: [number | null, number | null];
  gaps: [number, number];
  met: [number, number];
  nowReady: Entry[];
  newGaps: Entry[];
};

/** What moved between the previous scan and this one. Only a move between a gap and ready counts as a change in a check. */
export function changeSince(view: ReportView, entries: Entry[], previous: ReportView): Change {
  const before = new Map(previous.report.results.map((result) => [result.control_id, result.status]));
  const was = (entry: Entry) => before.get(entry.id);
  const prior = countsOf(entriesOf(previous));
  const now = countsOf(entries);
  return {
    at: previous.report.scanned_at,
    score: [previous.report.overall_score, view.report.overall_score],
    gaps: [prior.GAP, now.GAP],
    met: [prior.PASS, now.PASS],
    nowReady: entries.filter((entry) => was(entry) === "GAP" && entry.status === "PASS"),
    newGaps: entries.filter((entry) => was(entry) === "PASS" && entry.status === "GAP"),
  };
}

/** The scores a site has had, oldest first and ending with this scan, for the bars under "Score over time". */
export function scoreHistory(earlier: ScanSummary[], now: { at: string; score: number | null }) {
  const past = earlier.filter((scan) => scan.overall_score !== null).map((scan) => ({ at: scan.scanned_at, score: scan.overall_score as number, current: false }));
  return [...past.sort((a, b) => a.at.localeCompare(b.at)).slice(-5), ...(now.score === null ? [] : [{ at: now.at, score: now.score, current: true }])];
}
