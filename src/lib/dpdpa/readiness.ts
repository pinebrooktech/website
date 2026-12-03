import type { Role } from "@/lib/access";
import { isTeam } from "@/lib/access";
import { READINESS_AREAS, type Area } from "@/lib/services/catalogue";
import type { AreaBand, Areas } from "./runs";

/**
 * The readiness form: the assessment on pinebrooktechnologies.com/dpdpa/readiness and in the workspace, details
 * about the organisation, then the ten areas of the Act. Its questions live in lib/services/catalogue.ts. It scores
 * the answers alone; the website scan is the DPDPA scanner, a separate service.
 *
 * This file is the one scoring engine (decision D8). The public check, the workspace check and a saved check all
 * call scoreAnswers(), so the same answers give the same score and the same band on every surface:
 *   Yes 2, Partly 1, No 0, Not sure 0. An area's percent is its points over its maximum, rounded. The score out of
 *   100 weights each area's rounded percent by the area's share, over the areas that apply. Under 40 percent is
 *   "work", under 70 "mostly", the rest "ok"; an area answered Not sure throughout is "ask". The Children's data
 *   area counts when the visitor says they serve children (a check made before the question existed counts it).
 * It imports nothing that needs the server, so the unit tests run it as it is.
 */

type Scorable = { areas?: Areas | null; answers: Record<string, string> };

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
 * The scanner's areas that speak to each assessment area. Only checks made before readiness and the
 * scanner were separated carry a scan; a check now rests on the answers alone.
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
function scannedBand(area: Area, run: Pick<Scorable, "areas">): AreaBand {
  let band: AreaBand = "none";
  for (const key of SCANNED[area.key] ?? []) {
    const found = run.areas?.[key]?.band;
    if (found && found !== "ask" && found !== "none" && RANK[found] > RANK[band]) band = found;
  }
  return band;
}

/**
 * Each area's band in a preview: the worse of the guest's answers and what the scan found, so a
 * site that shows a gap is never "In place" because the answer said so.
 */
export function bandsOf(run: Scorable): Record<string, AreaBand> {
  return Object.fromEntries(
    areasFor(run.answers).map((area) => {
      const answered = answeredBand(area, run.answers);
      const scanned = scannedBand(area, run);
      return [area.key, RANK[scanned] > RANK[answered] ? scanned : answered];
    }),
  );
}

/** "3 of 10 areas need work". */
export function previewSummary(run: Scorable) {
  const bands = Object.values(bandsOf(run));
  return `${bands.filter((band) => band === "work").length} of ${bands.length} areas need work`;
}

/**
 * How much of a readiness check a person sees. There is no limit on checks, for anyone; what changes is the detail.
 * Guest: the state of each area. Client: the score and what to fix, area by area. The team: the full audit, every
 * answer with its points and each area's weight in the score.
 */
export type Level = "partial" | "full" | "audit";
export const readinessLevel = (role: Role): Level => (role === "guest" ? "partial" : isTeam(role) ? "audit" : "full");

/** The points one area scored from the answers, or null when none of its questions was answered. */
export function areaScore(area: Area, answers: Record<string, string>) {
  const given = area.questions.map((_, index) => answers[questionKey(area, index)]).filter(isAnswer);
  if (given.length === 0) return null;
  const points = given.reduce((sum, answer) => sum + ANSWERS.find((entry) => entry.value === answer)!.points, 0);
  const max = 2 * area.questions.length;
  return { points, max, percent: Math.round((points / max) * 100) };
}

/** The whole check out of 100: each area's percent, weighted by the area's share of the score, over the areas that apply. */
export function overallScore(run: Pick<Scorable, "answers">) {
  let weighted = 0;
  let weights = 0;
  for (const area of areasFor(run.answers)) {
    const score = areaScore(area, run.answers);
    if (!score) continue;
    weighted += score.percent * area.weight;
    weights += area.weight;
  }
  return weights ? Math.round(weighted / weights) : null;
}

/** The answers of one form, read from whatever holds them (a FormData, a stored check): each question the areas that apply ask, and how many are open. */
export function collectAnswers(kids: "yes" | "no", read: (key: string) => unknown) {
  const answers: Record<string, string> = { kids };
  let missing = 0;
  for (const area of areasFor({ kids })) {
    area.questions.forEach((_, index) => {
      const key = questionKey(area, index);
      const value = read(key);
      if (isAnswer(value)) answers[key] = value;
      else missing += 1;
    });
  }
  return { answers, missing };
}

/** A question that did not score full marks. Severity is the area's weight times the points missed, so the gaps that cost most come first. */
export type Gap = { area: Area; index: number; question: string; answer: Answer | undefined; severity: number };

export type AreaResult = { area: Area; score: ReturnType<typeof areaScore>; band: AreaBand };

/** Everything a results screen shows: the score out of 100, each area's score and band, and the gaps in order of cost. */
export function scoreAnswers(answers: Record<string, string>, areas: Areas | null = null) {
  const bands = bandsOf({ areas, answers });
  const results: AreaResult[] = areasFor(answers).map((area) => ({ area, score: areaScore(area, answers), band: bands[area.key] }));
  const gaps: Gap[] = results
    .flatMap(({ area }) =>
      area.questions.map((question, index): Gap => {
        const given = answers[questionKey(area, index)];
        const answer = isAnswer(given) ? given : undefined;
        const points = ANSWERS.find((entry) => entry.value === answer)?.points ?? 0;
        return { area, index, question, answer, severity: area.weight * (2 - points) };
      }),
    )
    .filter((gap) => gap.answer !== "yes")
    .sort((a, b) => b.severity - a.severity);
  return { overall: overallScore({ answers }), bands, areas: results, gaps };
}
