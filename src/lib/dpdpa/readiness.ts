import type { Role } from "@/lib/access";
import { isTeam } from "@/lib/access";
import { READINESS_AREAS, type Area } from "@/lib/services/catalogue";
import type { AreaBand, Areas } from "./runs";

type Scorable = { areas?: Areas | null; answers: Record<string, string> };

export const SECTORS = ["Healthcare", "BFSI", "EdTech", "Retail / E-commerce", "Other"] as const;

export const SIZES = [
  { value: "S", label: "Under 1 lakh" },
  { value: "M", label: "1 to 10 lakh" },
  { value: "L", label: "Over 10 lakh" },
] as const;

export const ANSWERS = [
  { value: "yes", label: "Yes", points: 2 },
  { value: "partly", label: "Partly", points: 1 },
  { value: "no", label: "No", points: 0 },
  { value: "unsure", label: "Not sure", points: 0 },
] as const;

export type Answer = (typeof ANSWERS)[number]["value"];
const isAnswer = (value: unknown): value is Answer => ANSWERS.some((answer) => answer.value === value);

const SCANNED: Record<string, string[]> = {
  notice: ["notice"],
  consent: ["consent_trackers"],
  retention: ["retention"],
  rights: ["rights"],
  security: ["informational"],
  children: ["children"],
  governance: ["contact_grievance"],
};

export const questionKey = (area: Area, index: number) => `${area.key}.${index}`;

export function servesChildren(answers: Record<string, string>) {
  return answers.kids !== "no";
}

export function areasFor(answers: Record<string, string>) {
  return READINESS_AREAS.filter((area) => !area.children || servesChildren(answers));
}

function answeredBand(area: Area, answers: Record<string, string>): AreaBand {
  const given = area.questions.map((_, index) => answers[questionKey(area, index)]).filter(isAnswer);
  if (given.length === 0) return "none";
  if (given.every((answer) => answer === "unsure")) return "ask";
  const points = given.reduce((sum, answer) => sum + ANSWERS.find((entry) => entry.value === answer)!.points, 0);
  const percent = (points / (2 * area.questions.length)) * 100;
  return percent < 40 ? "work" : percent < 70 ? "mostly" : "ok";
}

const RANK: Record<AreaBand, number> = { none: 0, ok: 1, ask: 2, mostly: 3, work: 4 };

function scannedBand(area: Area, run: Pick<Scorable, "areas">): AreaBand {
  let band: AreaBand = "none";
  for (const key of SCANNED[area.key] ?? []) {
    const found = run.areas?.[key]?.band;
    if (found && found !== "ask" && found !== "none" && RANK[found] > RANK[band]) band = found;
  }
  return band;
}

export function bandsOf(run: Scorable): Record<string, AreaBand> {
  return Object.fromEntries(
    areasFor(run.answers).map((area) => {
      const answered = answeredBand(area, run.answers);
      const scanned = scannedBand(area, run);
      return [area.key, RANK[scanned] > RANK[answered] ? scanned : answered];
    }),
  );
}

export function previewSummary(run: Scorable) {
  const bands = Object.values(bandsOf(run));
  return `${bands.filter((band) => band === "work").length} of ${bands.length} areas need work`;
}

export type Level = "partial" | "full" | "audit";
export const readinessLevel = (role: Role): Level => (role === "guest" ? "partial" : isTeam(role) ? "audit" : "full");

export function areaScore(area: Area, answers: Record<string, string>) {
  const given = area.questions.map((_, index) => answers[questionKey(area, index)]).filter(isAnswer);
  if (given.length === 0) return null;
  const points = given.reduce((sum, answer) => sum + ANSWERS.find((entry) => entry.value === answer)!.points, 0);
  const max = 2 * area.questions.length;
  return { points, max, percent: Math.round((points / max) * 100) };
}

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

export type Gap = { area: Area; index: number; question: string; answer: Answer | undefined; severity: number };

export type AreaResult = { area: Area; score: ReturnType<typeof areaScore>; band: AreaBand };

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
