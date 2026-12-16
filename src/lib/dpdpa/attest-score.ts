import { FULL_COMPLIANCE } from "./band";

export type ScoreModel = {
  base: number | null;
  categories: { weight: number; open: boolean; met: number; items: Record<string, number> }[];
};

export function bandOf(score: number) {
  if (score >= 100) return FULL_COMPLIANCE;
  if (score <= 40) return "Low Compliance";
  if (score <= 75) return "Partially Compliant";
  return "Largely Compliant";
}

export function scoreFrom(model: ScoreModel, attested: ReadonlySet<string>): { score: number; band: string } | null {
  let earned = 0;
  let total = 0;
  let any = false;
  for (const category of model.categories) {
    let added = 0;
    for (const [id, points] of Object.entries(category.items)) {
      if (!attested.has(id)) continue;
      added += points;
      any = true;
    }
    if (category.open) {
      earned += added;
      total += added;
      continue;
    }
    earned += Math.min(category.met + added, category.weight);
    total += category.weight;
  }
  if (!any || total <= 0) return null;
  const score = Math.min(100, Math.max(model.base ?? 0, Math.round((earned / total) * 100)));
  return { score, band: bandOf(score) };
}
