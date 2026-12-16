export const FULL_COMPLIANCE = "Full Compliance";

export function bandLabel(band: string, score: number | null): string;
export function bandLabel(band: string | null, score: number | null): string | null;
export function bandLabel(band: string | null, score: number | null) {
  return score === 100 ? FULL_COMPLIANCE : band;
}
