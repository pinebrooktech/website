import { getControlWeight } from "./report-copy";
import type { ScoreModel } from "./attest-score";
import type { ReportView, Status } from "./types";

const OPEN: ReadonlySet<Status> = new Set(["UNCLEAR", "NOT_ASSESSABLE"]);

export const isAttestable = (status: Status) => OPEN.has(status);

export function controlPoints(view: ReportView, controlId: string) {
  const category = view.controls[controlId]?.category;
  if (!category) return 0;
  const siblings = view.report.results.filter((result) => view.controls[result.control_id]?.category === category).length;
  return getControlWeight(controlId, view.control_weights, view.category_weights[category], siblings);
}

export function scoreModel(view: ReportView): ScoreModel {
  const notApplicable = new Set(view.report.not_applicable_categories ?? []);
  const categories = Object.entries(view.category_weights).map(([category, weight]) => {
    const items = view.report.results.filter((result) => view.controls[result.control_id]?.category === category);
    const points = (id: string) => getControlWeight(id, view.control_weights, weight, items.length);
    const assessed = items.some((result) => result.status === "PASS" || result.status === "GAP");
    return {
      weight,
      open: notApplicable.has(category) || !assessed,
      met: items.filter((result) => result.status === "PASS").reduce((sum, result) => sum + points(result.control_id), 0),
      items: Object.fromEntries(items.filter((result) => OPEN.has(result.status)).map((result) => [result.control_id, points(result.control_id)])),
    };
  });
  return { base: view.report.overall_score, categories };
}

export function attestableIds(view: ReportView) {
  return new Set(view.report.results.filter((result) => OPEN.has(result.status)).map((result) => result.control_id));
}
