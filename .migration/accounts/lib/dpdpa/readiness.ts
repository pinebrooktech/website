import type { AreaBand, Areas, Run } from "./runs";
import { AREAS } from "./types";

/** The questions on the guest readiness form, and the area each one speaks to. */
export const QUESTIONS = [
  { key: "children", area: "children", text: "Does this website collect personal data from children?", help: "Anyone under 18 counts as a child under the DPDP Act." },
  { key: "banner", area: "consent_trackers", text: "Do first-time visitors see a cookie or consent banner?", help: "A banner that lets them accept or reject tracking." },
  { key: "notice", area: "notice", text: "Do you publish a privacy notice?", help: "A page of its own, not a section of your terms." },
  { key: "contact", area: "contact_grievance", text: "Have you named someone visitors can contact about their data?", help: "A Data Protection Officer or another contact person." },
  { key: "rights", area: "rights", text: "Can people ask to see, correct or delete their data?", help: "By form, email or from their account." },
] as const;

/** A preview from the answers alone, for when the scanner is not connected. */
export function answeredAreas(answers: Record<string, string>): Areas {
  const areas: Areas = {};
  for (const question of QUESTIONS) {
    const answer = answers[question.key];
    const band: AreaBand =
      question.key === "children"
        ? answer === "no"
          ? "ok"
          : "ask"
        : answer === "yes"
          ? "ok"
          : answer === "no"
            ? "work"
            : "ask";
    areas[question.area] = { band, checks: 0 };
  }
  areas.informational = { band: "none", checks: 0 };
  areas.retention = { band: "none", checks: 0 };
  return areas;
}

/** Each area's band in a preview: what the scan found where it could tell, the guest's own answers elsewhere. */
export function bandsOf(run: Pick<Run, "areas" | "answers">): Record<string, AreaBand> {
  const answered = answeredAreas(run.answers);
  return Object.fromEntries(AREAS.map((area) => [area.key, run.areas?.[area.key]?.band ?? answered[area.key]?.band ?? "none"]));
}
