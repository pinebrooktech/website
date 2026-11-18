import { READINESS_AREAS, type Area } from "@/lib/services/catalogue";
import type { AreaBand, Run } from "./runs";

/**
 * The guest readiness form: the assessment on pinebrooktechnologies.com/dpdpa/readiness, four details
 * about the organisation, then the ten areas of the Act. Its questions live in lib/services/catalogue.ts.
 */

export const SECTORS = ["Healthcare", "BFSI", "EdTech", "Retail / E-commerce", "Other"] as const;

export const SIZES = [
  { value: "S", label: "Under 1 lakh" },
  { value: "M", label: "1 to 10 lakh" },
  { value: "L", label: "Over 10 lakh" },
] as const;

/** The answers each question takes, with the points they score, as on the website. Not sure scores nothing. */
export const ANSWERS = [
  { value: "yes", label: "Yes", points: 2 },
  { value: "partly", label: "Partly", points: 1 },
  { value: "no", label: "No", points: 0 },
  { value: "unsure", label: "Not sure", points: 0 },
] as const;

export type Answer = (typeof ANSWERS)[number]["value"];
export const isAnswer = (value: unknown): value is Answer => ANSWERS.some((answer) => answer.value === value);

/**
 * The scanner's areas that speak to each assessment area. The scan can tell where a public page shows
 * it; everything else rests on the guest's answers.
 */
const SCANNED: Record<string, string[]> = {
  notice: ["notice"],
  consent: ["consent_trackers"],
  retention: ["retention"],
  rights: ["rights"],
  security: ["informational"],
  children: ["children"],
  governance: ["contact_grievance"],
};

/** The form field for one question. */
export const questionKey = (area: Area, index: number) => `${area.key}.${index}`;

/** Whether the guest said they serve children. Older checks, before the question existed, did not say. */
export function servesChildren(answers: Record<string, string>) {
  return answers.kids !== "no";
}

/** The areas a check covers: the Children's data area only where children may use the service. */
export function areasFor(answers: Record<string, string>) {
  return READINESS_AREAS.filter((area) => !area.children || servesChildren(answers));
}

/** An area's band from the guest's answers alone, scored as the website scores it. */
function answeredBand(area: Area, answers: Record<string, string>): AreaBand {
  const given = area.questions.map((_, index) => answers[questionKey(area, index)]).filter(isAnswer);
  if (given.length === 0) return "none";
  if (given.every((answer) => answer === "unsure")) return "ask";
  const points = given.reduce((sum, answer) => sum + ANSWERS.find((entry) => entry.value === answer)!.points, 0);
  const percent = (points / (2 * area.questions.length)) * 100;
  return percent < 40 ? "work" : percent < 70 ? "mostly" : "ok";
}

const RANK: Record<AreaBand, number> = { none: 0, ok: 1, ask: 2, mostly: 3, work: 4 };

/** The worst of the scanner's findings in the areas that speak to this one, ignoring what it could not tell. */
function scannedBand(area: Area, run: Pick<Run, "areas">): AreaBand {
  let band: AreaBand = "none";
  for (const key of SCANNED[area.key] ?? []) {
    const found = run.areas?.[key]?.band;
    if (found && found !== "ask" && found !== "none" && RANK[found] > RANK[band]) band = found;
  }
  return band;
}

/** How many scanner checks speak to an area. */
export function scannedChecks(area: Area, run: Pick<Run, "areas">) {
  return (SCANNED[area.key] ?? []).reduce((sum, key) => sum + (run.areas?.[key]?.checks ?? 0), 0);
}

/**
 * Each area's band in a preview: the worse of the guest's answers and what the scan found, so a
 * site that shows a gap is never "In place" because the answer said so.
 */
export function bandsOf(run: Pick<Run, "areas" | "answers">): Record<string, AreaBand> {
  return Object.fromEntries(
    areasFor(run.answers).map((area) => {
      const answered = answeredBand(area, run.answers);
      const scanned = scannedBand(area, run);
      return [area.key, RANK[scanned] > RANK[answered] ? scanned : answered];
    }),
  );
}

/** "3 of 10 areas need work". */
export function previewSummary(run: Pick<Run, "areas" | "answers">) {
  const bands = Object.values(bandsOf(run));
  return `${bands.filter((band) => band === "work").length} of ${bands.length} areas need work`;
}
