import { AREAS, CHECKS, type AreaKey, type Check, type Scope } from "./assessment-checks";

export const STATUSES = [
  { value: "met", label: "Met", points: 2 },
  { value: "partly", label: "Partly met", points: 1 },
  { value: "not_met", label: "Not met", points: 0 },
  { value: "na", label: "Not applicable", points: null },
] as const;

export type Status = (typeof STATUSES)[number]["value"];
export const isStatus = (value: unknown): value is Status => STATUSES.some((status) => status.value === value);
export const statusLabel = (status: Status) => STATUSES.find((entry) => entry.value === status)!.label;

export const PROGRESS = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
] as const;

export type Progress = (typeof PROGRESS)[number]["value"];
export const isProgress = (value: unknown): value is Progress => PROGRESS.some((entry) => entry.value === value);

export type Answer = {
  status: Status | null;
  proof: string;
  notes: string;
  owner: string;
  due: string | null;
  progress: Progress;
};

export type Rating = "green" | "amber" | "red";
export type Priority = "High" | "Medium" | "Low";

export const PRIORITY_WINDOW: Record<Priority, string> = {
  High: "Days 1-30",
  Medium: "Days 31-60",
  Low: "Days 61-90",
};

export const applies = (check: Check, scope: Scope) => check.when === "ALL" || scope[check.when];

export function ratingOf(percent: number): Rating {
  return percent < 40 ? "red" : percent < 70 ? "amber" : "green";
}

function pointsOf(check: Check, status: Status | null) {
  const points = STATUSES.find((entry) => entry.value === status)?.points;
  return points === null || points === undefined ? null : { got: points * check.weight, max: 2 * check.weight };
}

export function priorityOf(gap: number): Priority {
  return gap >= 6 ? "High" : gap >= 3 ? "Medium" : "Low";
}

export type Tally = {
  apply: number;
  answered: number;
  met: number;
  partly: number;
  notMet: number;
  high: number;
  got: number;
  max: number;
};
export type Gap = {
  check: Check;
  status: Status;
  gap: number;
  priority: Priority;
  answer: Answer;
};

const emptyTally = (): Tally => ({
  apply: 0,
  answered: 0,
  met: 0,
  partly: 0,
  notMet: 0,
  high: 0,
  got: 0,
  max: 0,
});

export const percentOf = (tally: Tally) => (tally.max ? Math.round((tally.got / tally.max) * 100) : null);
export const progressOf = (tally: Tally) => (tally.apply ? Math.round((tally.answered / tally.apply) * 100) : 0);

export function scoreAssessment(scope: Scope, answers: ReadonlyMap<string, Answer>) {
  const overall = emptyTally();
  const areas = new Map<AreaKey, Tally>(AREAS.map((area) => [area.key, emptyTally()]));
  const gaps: Gap[] = [];
  CHECKS.forEach((check) => {
    if (!applies(check, scope)) return;
    const area = areas.get(check.area)!;
    const answer = answers.get(check.id);
    const status = answer?.status ?? null;
    for (const tally of [overall, area]) {
      tally.apply++;
      if (status) tally.answered++;
      if (status === "met") tally.met++;
      if (status === "partly") tally.partly++;
      if (status === "not_met") tally.notMet++;
    }
    const points = pointsOf(check, status);
    if (!points) return;
    for (const tally of [overall, area]) {
      tally.got += points.got;
      tally.max += points.max;
    }
    const gap = points.max - points.got;
    if (gap === 0 || !answer || !status) return;
    const priority = priorityOf(gap);
    if (priority === "High") {
      overall.high++;
      area.high++;
    }
    gaps.push({ check, status, gap, priority, answer });
  });
  const order = new Map(CHECKS.map((check, index) => [check.id, index]));
  gaps.sort((a, b) => b.gap - a.gap || order.get(a.check.id)! - order.get(b.check.id)!);
  return { overall, areas, gaps };
}
