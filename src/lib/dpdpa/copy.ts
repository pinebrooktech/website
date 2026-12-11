import type { ChildrenData, ScenarioId, Severity, Status } from "@/lib/dpdpa/types";
export const PRODUCT_NAME = "DPDP Readiness";
export const STATUS: Record<Status, {
    label: string;
    plural: string;
    description: string;
    order: number;
}> = {
    GAP: {
        label: "Action required",
        plural: "Action required",
        description: "The requirement is not met on the website yet.",
        order: 0,
    },
    UNCLEAR: {
        label: "Not evident on website",
        plural: "Not evident on website",
        description: "This couldn't be seen on the website, so it isn't scored. Please confirm it.",
        order: 1,
    },
    NOT_ASSESSABLE: {
        label: "Needs your confirmation",
        plural: "Needs your confirmation",
        description: "This depends on internal processes or pages we couldn't see. Please confirm it.",
        order: 2,
    },
    PASS: {
        label: "Met",
        plural: "Met",
        description: "The requirement is in place on the website.",
        order: 3,
    },
    INFO: {
        label: "Observation",
        plural: "Observations",
        description: "For your information. It isn't scored.",
        order: 4,
    },
};
export const SEVERITY: Record<Severity, {
    label: string;
    rank: number;
}> = {
    high: { label: "High", rank: 3 },
    medium: { label: "Medium", rank: 2 },
    low: { label: "Low", rank: 1 },
};
export const CATEGORY: Record<string, string> = {
    consent_trackers: "Consent & Cookies",
    notice: "Privacy Notice",
    contact_grievance: "Grievance Redressal",
    rights: "Your Users' Rights",
    children: "Children's Data",
    retention: "Data Retention",
    informational: "Website Security",
};
export function categoryLabel(category: string): string {
    return CATEGORY[category] ?? category;
}
export const CATEGORY_DESCRIPTION: Record<string, string> = {
    consent_trackers: "Whether visitors are asked before analytics and advertising tags run, and whether a refusal is respected.",
    notice: "Whether the privacy notice is easy to find and tells people what is collected, why, and how to withdraw consent.",
    contact_grievance: "Whether people can reach someone about their data and know how to raise a complaint.",
    rights: "Whether people are told how to access, correct or erase their data, or nominate someone.",
    children: "Whether data from anyone under 18 is collected only with a parent's verifiable consent.",
    retention: "Whether the site says how long it keeps personal data. Reported, not scored.",
    informational: "Security and third-party observations, such as HTTPS and outside services. Reported, not scored.",
};
export const BAND: Record<string, {
    meaning: string;
    tone: "gap" | "neutral" | "pass";
}> = {
    "Largely Compliant": {
        meaning: "Most of what we could assess is already in place. Close the remaining items and confirm the rest.",
        tone: "pass",
    },
    "Partially Compliant": {
        meaning: "Some requirements are in place, but there are items to fix before the Rules apply. Start with the high-priority ones.",
        tone: "neutral",
    },
    "Low Compliance": {
        meaning: "Several important requirements aren't visible on the website yet. Start with the high-priority items below.",
        tone: "gap",
    },
    "Not assessable": {
        meaning: "Too few requirements could be assessed from the website to give a score. Please confirm the items below.",
        tone: "neutral",
    },
};
export const PRIORITY: Record<Severity, string> = {
    high: "High priority",
    medium: "Medium priority",
    low: "Low priority",
};
export const OVERVIEW = {
    tiles: {
        gaps: {
            label: "Action required",
            hint: "Requirements the Act or Rules set that aren't met on the website yet.",
        },
        check: {
            label: "Needs your confirmation",
            hint: "Not evident on the website, or dependent on internal processes. Please confirm.",
        },
        ready: {
            label: "Met",
            hint: "Requirements in place on the website. Keep them that way.",
        },
    },
    planTitle: "Your action plan",
    dialHint: "Each segment is one requirement, grouped by domain.",
    areasTitle: "Domain-by-domain Scorecard",
    areasNote: "High-priority items carry more weight in a domain's score. Domains with nothing assessable are marked Not scored.",
    aboutTitle: "About this assessment",
    aboutVisits: "We visited the site three times as a first-time visitor: ignoring the cookie banner, accepting it, and rejecting it. Then we read the pages below.",
    rescan: "After you make changes, request a re-assessment to see your new results.",
};
export const ACTION_PLAN = {
    tabs: { fix: "Action required", check: "Needs your confirmation", ready: "Met" },
    intro: {
        fix: "Gaps, highest priority first. Open one to see what we found, what to change and the law behind it, then mark your progress.",
        check: "We couldn't get a clear answer on these, often because a page didn't load or a banner didn't appear for us. They're left out of the score, not counted as passing. Look at each one and tick it off.",
        ready: "We found evidence that these are in place. Keep them that way when the site changes.",
    },
    empty: {
        fix: "No gaps on this scan. Look at the items to check by hand before relying on it.",
        check: "Every check gave a clear result on this scan.",
        ready: "Nothing came back ready on this scan yet.",
    },
    noMatch: "Nothing matches these filters. Choose All priorities and All areas to see everything.",
    progressNote: "Marked by you and saved in this browser only. It doesn't change the results; scan again to confirm a fix.",
    stillGap: (date: string) => `You marked this done, but the scan from ${date} still finds the gap. If you fixed it after that, scan again to confirm.`,
};
export const SITE_FACTS = {
    title: "What we found on the website",
    intro: "What a first-time visitor saw on each of the three visits.",
};
export const COMPARE = {
    title: "Change since last assessment",
    first: "This is the first scan of this site we have. Scan again after making changes and this section will show what moved.",
    newlyReady: "Now ready",
    newGaps: "New gaps",
    noMoves: "No check changed between a gap and ready.",
};
export const SCENARIO: Record<ScenarioId, {
    short: string;
    long: string;
}> = {
    S1: { short: "Ignored banner", long: "Visit 1 of 3: no interaction with the cookie banner" },
    S2: { short: "Accepted", long: "Visit 2 of 3: accepted cookies" },
    S3: { short: "Rejected", long: "Visit 3 of 3: rejected cookies" },
};
export const TRACKER_CATEGORY: Record<string, string> = {
    advertising: "Advertising",
    analytics: "Analytics",
    session_replay: "Session replay",
    marketing: "Marketing",
    social: "Social",
    fingerprinting: "Fingerprinting",
    performance: "Performance monitoring",
};
export const PAGE_KIND: Record<string, string> = {
    policy: "Privacy notice",
    contact: "Contact page",
    grievance: "Grievance page",
    rights: "Rights page",
};
export const DISCLAIMER = "This assessment reflects information publicly visible on the website at the time of the " +
    "assessment. It is not legal advice or a certification of compliance. Please review the " +
    "findings with your legal counsel.";
export const EMPTY = {
    scans: {
        title: "No scans yet",
        description: "Run `dpdp-scan <url>` and the report will appear here.",
    },
    findings: {
        title: "Nothing to show",
        description: "No findings match these filters. Try showing all findings.",
    },
    trackers: {
        title: "No known trackers seen",
        description: "None of the requests in the three visits matched our tracker catalogue. Third-party " +
            "requests that aren't known trackers are listed under Site security.",
    },
};
export function shortCitation(ref: string): string {
    return ref.replace(/^DPDP (Act|Rules)\s+/, "");
}
export function longCitation(ref: string): string {
    const act = ref.match(/^DPDP Act ss?\.\s*(.+)$/);
    if (act) {
        const many = act[1].includes(",");
        return `${many ? "Sections" : "Section"} ${act[1]} of the DPDP Act, 2023`;
    }
    const rule = ref.match(/^DPDP Rules (.+)$/);
    if (rule)
        return `${rule[1]} of the DPDP Rules, 2025`;
    return ref;
}
export const SCAN_STEPS = [
    { stage: "start", label: "Check the address is safe to visit" },
    { stage: "S1", label: SCENARIO.S1.long },
    { stage: "S2", label: SCENARIO.S2.long },
    { stage: "S3", label: SCENARIO.S3.long },
    { stage: "discovery", label: "Find and read the privacy notice" },
    { stage: "analysis", label: "Assess the 24 readiness controls" },
] as const;
export type ScanStepStage = (typeof SCAN_STEPS)[number]["stage"];
export function stepNote(stage: string, state: string, detail: Record<string, unknown>): string[] {
    if (state === "error") {
        return stage === "S1" || stage === "S2" || stage === "S3"
            ? ["This visit didn't complete. Its checks will come back as couldn't verify."]
            : ["This step didn't complete."];
    }
    const notes: string[] = [];
    if (stage === "S1" || stage === "S2" || stage === "S3") {
        if (detail.banner_found === true)
            notes.push("Cookie banner found");
        if (detail.banner_found === false) {
            notes.push(stage === "S2"
                ? "No cookie banner found, so there was nothing to accept"
                : stage === "S3"
                    ? "No cookie banner found, so there was nothing to reject"
                    : "No cookie banner found");
        }
        const n = detail.third_party_domains;
        if (typeof n === "number")
            notes.push(`${n} third-party ${n === 1 ? "domain" : "domains"} contacted`);
        if (detail.blocked_suspected === true) {
            notes.push("The site may be limiting automated visits. Some checks may come back as couldn't verify.");
        }
    }
    if (stage === "discovery" && detail.policy_found === false) {
        notes.push("We couldn't find a privacy notice. Notice checks will say so.");
    }
    return notes;
}
export const FAILURE: Record<string, {
    title: string;
    description: string;
}> = {
    url_rejected: {
        title: "We can't scan that address",
        description: "Check the address and try again.",
    },
    scan_error: {
        title: "The scan stopped before it finished",
        description: "Try again. If it keeps failing, the site may be blocking automated visits; try a different page of the site.",
    },
    timeout: {
        title: "The scan took too long and was stopped",
        description: "Try again later, or scan a different page of the site.",
    },
    cancelled: {
        title: "Scan cancelled",
        description: "No report was created. Start a new scan when you're ready.",
    },
    out_of_memory: {
        title: "The scan ran out of memory",
        description: "The scan process exceeded available memory and was stopped. Try again later, or scan a lighter page.",
    },
};
export const SCAN_LOST = {
    title: "This scan was interrupted",
    description: "The scan service restarted before the scan finished, so no report was created.",
};
export const NEW_SCAN = {
    title: "Scan a website",
    disabledTitle: "New scans are switched off",
    disabledBody: "This site shows saved readiness reports only. You can browse them from the Scans page.",
    intro: "We open the site as a first-time visitor from India three times: ignoring the cookie banner, accepting it and rejecting it. Then we read its privacy notice and check 25 controls from the DPDP Act and Rules. It takes a few minutes.",
    urlLabel: "Website address",
    urlHint: "The home page usually works best, for example https://example.in",
    childrenLegend: "Does this website collect personal data from children?",
    childrenHint: "Anyone under 18 counts as a child under the DPDP Act. If the scan finds no children's forms or pages, your answer decides the two children's checks. What the scan does find always comes first.",
    attestLabel: "I'm authorised to assess this website",
    attestHint: "Only scan sites you own or have permission to test.",
    submit: "Start scan",
};
export const CHILDREN_DATA: Record<ChildrenData, string> = {
    yes: "Yes",
    no: "No",
    unsure: "Not sure",
};
export const CHILDREN_DATA_DECLARED: Record<ChildrenData, string> = {
    yes: "Declared: collects children's data",
    no: "Declared: doesn't collect children's data",
    unsure: "Children's data: not declared",
};
