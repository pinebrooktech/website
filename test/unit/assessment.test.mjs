import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { CHECKS, AREAS } = await import("../../src/lib/dpdpa/assessment-checks.ts");
const { scoreAssessment, percentOf, progressOf, ratingOf, priorityOf } = await import("../../src/lib/dpdpa/assessment-score.ts");

const answer = (status) => ({
  status,
  proof: "folder",
  notes: "",
  owner: "",
  due: null,
  progress: "not_started",
});
const scope = {
  CHILD: true,
  APP: true,
  RESEARCH: true,
  SDF: false,
  CM: false,
  STATE: false,
};
const workbook = () => {
  const exceptions = {
    "GOV-3": "partly",
    "NOT-1": "not_met",
    "SEC-6": "partly",
    "RET-3": "partly",
    "RES-1": null,
    "RES-2": null,
  };
  return new Map(CHECKS.map((check) => [check.id, answer(check.id in exceptions ? exceptions[check.id] : "met")]));
};

test("the catalogue holds the workbook's 64 checks in 15 areas, with unique ids and weights from 1 to 3", () => {
  assert.equal(CHECKS.length, 64);
  assert.equal(AREAS.length, 15);
  assert.equal(new Set(CHECKS.map((check) => check.id)).size, 64);
  for (const check of CHECKS) {
    assert.ok([1, 2, 3].includes(check.weight), check.id);
    assert.ok(
      AREAS.some((area) => area.key === check.area),
      check.id,
    );
  }
});

test("the filled example scores as the workbook does", () => {
  const { overall, areas, gaps } = scoreAssessment(scope, workbook());
  assert.deepEqual(
    {
      apply: overall.apply,
      answered: overall.answered,
      met: overall.met,
      partly: overall.partly,
      notMet: overall.notMet,
      high: overall.high,
    },
    { apply: 58, answered: 56, met: 52, partly: 3, notMet: 1, high: 1 },
  );
  assert.equal(percentOf(overall), 96);
  assert.equal(progressOf(overall), 97);
  const area = (key) => percentOf(areas.get(key));
  assert.deepEqual([area("governance"), area("notice"), area("security"), area("retention"), area("consent")], [90, 70, 95, 88, 100]);
  assert.equal(areas.get("sdf").apply, 0);
  assert.equal(area("research"), null);
  assert.deepEqual(
    gaps.map((gap) => `${gap.check.id} ${gap.priority}`),
    ["NOT-1 High", "GOV-3 Low", "SEC-6 Low", "RET-3 Low"],
  );
});

test("scope switches checks on and off, and not applicable answers are left out of the score", () => {
  const none = {
    CHILD: false,
    APP: false,
    RESEARCH: false,
    SDF: false,
    CM: false,
    STATE: false,
  };
  const all = {
    CHILD: true,
    APP: true,
    RESEARCH: true,
    SDF: true,
    CM: true,
    STATE: true,
  };
  assert.equal(scoreAssessment(none, new Map()).overall.apply, 51);
  assert.equal(scoreAssessment(all, new Map()).overall.apply, 64);
  const answers = new Map([
    ["GOV-1", answer("na")],
    ["GOV-2", answer("not_met")],
  ]);
  const { overall, gaps } = scoreAssessment(none, answers);
  assert.equal(overall.answered, 2);
  assert.equal(percentOf(overall), 0);
  assert.deepEqual(
    gaps.map((gap) => `${gap.check.id} ${gap.priority}`),
    ["GOV-2 Medium"],
  );
  assert.equal(percentOf(scoreAssessment(none, new Map()).overall), null);
});

test("ratings and priorities follow the workbook's thresholds", () => {
  assert.deepEqual([39, 40, 69, 70].map(ratingOf), ["red", "amber", "amber", "green"]);
  assert.deepEqual([6, 4, 3, 2, 1].map(priorityOf), ["High", "Medium", "Medium", "Low", "Low"]);
});
