import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { scoreFrom, bandOf } = await import("../../src/lib/dpdpa/attest-score.ts");
const { bandLabel } = await import("../../src/lib/dpdpa/band.ts");
const { scoreModel, controlPoints, attestableIds } = await import("../../src/lib/dpdpa/attest.ts");

const CATEGORY = { C: "consent_trackers", N: "notice", G: "contact_grievance", R: "rights", K: "children" };
const STATUS = {
  "C-01": "PASS", "C-02": "NOT_ASSESSABLE", "C-03": "NOT_ASSESSABLE", "C-04": "UNCLEAR", "C-05": "UNCLEAR", "C-06": "UNCLEAR", "C-07": "NOT_ASSESSABLE", "C-08": "UNCLEAR",
  "N-01": "PASS", "N-02": "GAP", "N-03": "PASS", "N-04": "PASS", "N-05": "GAP", "N-06": "GAP", "N-07": "PASS",
  "G-01": "PASS", "G-02": "PASS", "G-03": "GAP",
  "R-01": "PASS", "R-02": "PASS",
  "K-01": "PASS", "K-02": "PASS",
};

function view(overrides = {}) {
  const results = Object.entries({ ...STATUS, ...overrides }).map(([id, status]) => ({ control_id: id, status }));
  return {
    report: { overall_score: 78, results, not_applicable_categories: ["consent_trackers"] },
    controls: Object.fromEntries(Object.keys(STATUS).map((id) => [id, { category: CATEGORY[id[0]] }])),
    category_weights: { consent_trackers: 35, notice: 25, contact_grievance: 15, rights: 15, children: 10 },
  };
}
const score = (v, ids) => scoreFrom(scoreModel(v), new Set(ids));

test("no attestations leaves the scanner score alone", () => {
  assert.equal(score(view(), []), null);
});

test("confirming a check in a not applicable domain adds its points to both sides", () => {
  assert.deepEqual(score(view(), ["C-02"]), { score: 79, band: "Largely Compliant" });
  assert.deepEqual(score(view(), ["C-02", "C-03", "C-04", "C-05", "C-06", "C-07", "C-08"]), { score: 85, band: "Largely Compliant" });
});

test("confirming a check in a scored domain adds its points to the earned side only", () => {
  assert.deepEqual(score(view({ "N-06": "NOT_ASSESSABLE" }), ["N-06"]), { score: 81, band: "Largely Compliant" });
});

test("only checks that could not be settled can be confirmed", () => {
  assert.equal(score(view(), ["N-02", "N-01"]), null);
  assert.deepEqual([...attestableIds(view())].sort(), ["C-02", "C-03", "C-04", "C-05", "C-06", "C-07", "C-08"]);
});

test("a confirmation for a check that later became a gap does not count", () => {
  assert.equal(score(view({ "C-02": "GAP" }), ["C-02"]), null);
});

test("points come from the allotted weights and bands follow the scale", () => {
  assert.equal(controlPoints(view(), "C-02"), 5.25);
  assert.equal(controlPoints(view(), "C-04"), 3.5);
  assert.equal(bandOf(40), "Low Compliance");
  assert.equal(bandOf(41), "Partially Compliant");
  assert.equal(bandOf(76), "Largely Compliant");
  assert.equal(bandOf(99), "Largely Compliant");
  assert.equal(bandOf(100), "Full Compliance");
});

test("only a score of exactly 100 is called full compliance", () => {
  assert.equal(bandLabel("Largely Compliant", 100), "Full Compliance");
  assert.equal(bandLabel("Largely Compliant", 99), "Largely Compliant");
  assert.equal(bandLabel(null, null), null);
});
