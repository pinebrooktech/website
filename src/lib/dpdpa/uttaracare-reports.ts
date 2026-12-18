export type Result = "compliant" | "notCompliant" | "notEvident" | "discuss" | "notApplicable";
export type Band = "Low Compliance" | "Partially Compliant" | "Largely Compliant";

export type Requirement = { name: string; domain: string; old: Result; now: Result };
export type DomainPoints = { name: string; weight: number; earned: number | null };
export type Snapshot = {
  key: "old" | "now";
  label: string;
  score: number;
  band: Band;
  trackingTools: number;
  domains: DomainPoints[];
};

export const ASSESSED = "2026-12-09";
export const ASSESSED_LABEL = "9 December 2026";

export const RESULT_LABEL: Record<Result, string> = {
  compliant: "Compliant",
  notCompliant: "Not compliant",
  notEvident: "Not evident on website",
  discuss: "To be discussed before evaluation",
  notApplicable: "Not applicable",
};

const CONSENT = "Consent & Cookies";
const NOTICE = "Privacy Notice";
const GRIEVANCE = "Grievance Redressal";
const RIGHTS = "Your Users' Rights";
const CHILDREN = "Children's Data";

export const REQUIREMENTS: Requirement[] = [
  { domain: CONSENT, name: "No tracking before visitors agree", old: "notEvident", now: "notApplicable" },
  { domain: CONSENT, name: "Visitors who say no are not tracked", old: "notEvident", now: "notApplicable" },
  { domain: CONSENT, name: "Consent banner when tracking tools are used", old: "notEvident", now: "notApplicable" },
  { domain: CONSENT, name: "Reject button beside Accept", old: "notEvident", now: "notApplicable" },
  { domain: CONSENT, name: "No pre-ticked consent boxes", old: "notEvident", now: "notApplicable" },
  { domain: CONSENT, name: "A separate choice for each purpose", old: "notEvident", now: "notApplicable" },
  { domain: CONSENT, name: "An easy way to change or withdraw consent", old: "notCompliant", now: "notApplicable" },
  { domain: CONSENT, name: "Consent request links to the privacy notice", old: "notEvident", now: "notApplicable" },
  { domain: NOTICE, name: "Privacy notice published", old: "compliant", now: "compliant" },
  { domain: NOTICE, name: "Privacy notice linked where data is collected", old: "discuss", now: "discuss" },
  { domain: NOTICE, name: "Notice lists the data you collect", old: "compliant", now: "compliant" },
  { domain: NOTICE, name: "Notice explains why data is used", old: "compliant", now: "compliant" },
  { domain: NOTICE, name: "Notice explains how to withdraw consent, use rights and complain", old: "notCompliant", now: "compliant" },
  { domain: NOTICE, name: "Privacy notice in an Indian language", old: "notCompliant", now: "notCompliant" },
  { domain: NOTICE, name: "Notice can be read on its own", old: "compliant", now: "compliant" },
  { domain: GRIEVANCE, name: "Privacy contact published", old: "notCompliant", now: "compliant" },
  { domain: GRIEVANCE, name: "Complaint-handling process published", old: "notCompliant", now: "compliant" },
  { domain: GRIEVANCE, name: "Response time for complaints stated", old: "notCompliant", now: "compliant" },
  { domain: RIGHTS, name: "Users can ask to see, correct or delete their data", old: "notCompliant", now: "compliant" },
  { domain: RIGHTS, name: "Right to nominate someone", old: "notCompliant", now: "notCompliant" },
  { domain: CHILDREN, name: "Parental consent for users under 18", old: "compliant", now: "compliant" },
  { domain: CHILDREN, name: "No tracking or targeted ads aimed at children", old: "compliant", now: "compliant" },
];

export const OLD_SITE: Snapshot = {
  key: "old",
  label: "Old website",
  score: 27,
  band: "Low Compliance",
  trackingTools: 3,
  domains: [
    { name: CONSENT, weight: 35, earned: 0 },
    { name: NOTICE, weight: 25, earned: 14.29 },
    { name: GRIEVANCE, weight: 15, earned: 0 },
    { name: RIGHTS, weight: 15, earned: 0 },
    { name: CHILDREN, weight: 10, earned: 10 },
  ],
};

export const NEW_SITE: Snapshot = {
  key: "now",
  label: "New website",
  score: 91,
  band: "Largely Compliant",
  trackingTools: 0,
  domains: [
    { name: CONSENT, weight: 35, earned: null },
    { name: NOTICE, weight: 25, earned: 19.65 },
    { name: GRIEVANCE, weight: 15, earned: 15 },
    { name: RIGHTS, weight: 15, earned: 11.25 },
    { name: CHILDREN, weight: 10, earned: 10 },
  ],
};

export function countResults(key: "old" | "now"): Record<Result, number> {
  const counts: Record<Result, number> = { compliant: 0, notCompliant: 0, notEvident: 0, discuss: 0, notApplicable: 0 };
  for (const requirement of REQUIREMENTS) counts[requirement[key]] += 1;
  return counts;
}

export const FIXED = REQUIREMENTS.filter((r) => r.old === "notCompliant" && r.now === "compliant");
export const NO_LONGER_APPLY = REQUIREMENTS.filter((r) => r.now === "notApplicable");
export const STILL_OPEN = REQUIREMENTS.filter((r) => r.now === "notCompliant");
export const TO_DISCUSS = REQUIREMENTS.filter((r) => r.now === "discuss");

export function pointsLabel({ earned, weight }: DomainPoints): string {
  return earned === null ? "Not applicable" : `${earned} of ${weight}`;
}
