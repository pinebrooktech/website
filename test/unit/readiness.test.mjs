// The readiness engine (src/lib/dpdpa/readiness.ts) is the one scorer for the public check and the workspace check (decision D8).
// These run the real module. The two surfaces reach it differently: the public form scores the browser's answers with
// scoreAnswers(); the workspace scores a stored check with overallScore() and bandsOf(). They must agree on every answer set.
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { ANSWERS, areasFor, bandsOf, collectAnswers, overallScore, previewSummary, questionKey, scoreAnswers } = await import("../../src/lib/dpdpa/readiness.ts");
const { READINESS_AREAS, SOLUTIONS, slugOf } = await import("../../src/lib/services/catalogue.ts");

/** Every question in every area, answered the same way. */
const all = (value, kids = "yes") => collectAnswers(kids, () => value).answers;
/** Cycles through the four answers, offset so different sets differ. */
const cycle = (offset, kids = "yes") => {
  let n = offset;
  return collectAnswers(kids, () => ANSWERS[n++ % ANSWERS.length].value).answers;
};
/** Seeded, so a failure is repeatable. */
const random = (seed, kids = "yes") => {
  let x = seed;
  return collectAnswers(kids, () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return ANSWERS[x % ANSWERS.length].value;
  }).answers;
};

const SETS = [
  ["all yes", all("yes")],
  ["all partly", all("partly")],
  ["all no", all("no")],
  ["all not sure", all("unsure")],
  ["all yes, no children", all("yes", "no")],
  ["cycle 0", cycle(0)],
  ["cycle 1, no children", cycle(1, "no")],
  ["cycle 3", cycle(3)],
  ...Array.from({ length: 40 }, (_, i) => [`random ${i}`, random(i + 1, i % 3 ? "yes" : "no")]),
];

test("identical answers give identical scores and bands on the public check and in the workspace", () => {
  for (const [name, answers] of SETS) {
    // The public form: the browser's answers, scored in place.
    const publicCheck = scoreAnswers(answers);
    // The workspace: the same answers stored on a check, read back by the functions its page calls.
    const stored = { areas: null, answers: { ...answers } };
    assert.equal(publicCheck.overall, overallScore(stored), `${name}: score`);
    assert.deepEqual(publicCheck.bands, bandsOf(stored), `${name}: bands`);
    assert.equal(publicCheck.areas.length, areasFor(answers).length, `${name}: areas`);
    for (const result of publicCheck.areas) assert.equal(result.band, bandsOf(stored)[result.area.key], `${name}: ${result.area.key}`);
    assert.match(previewSummary(stored), /^\d+ of \d+ areas need work$/);
    assert.equal(publicCheck.overall >= 0 && publicCheck.overall <= 100, true, `${name}: out of range`);
  }
});

test("the same answers score the same however the form read them", () => {
  // The public form builds its answers from clicks, the workspace from a posted form: both through collectAnswers.
  const posted = new Map(Object.entries(random(7)));
  const fromForm = collectAnswers("yes", (key) => posted.get(key));
  assert.equal(fromForm.missing, 0);
  assert.deepEqual(scoreAnswers(fromForm.answers), scoreAnswers(random(7)));
});

test("the rules: Yes 2, Partly 1, No and Not sure 0; bands at 40 and 70; Not sure throughout is its own band", () => {
  assert.equal(scoreAnswers(all("yes")).overall, 100);
  assert.equal(scoreAnswers(all("partly")).overall, 50);
  assert.equal(scoreAnswers(all("no")).overall, 0);
  assert.equal(scoreAnswers(all("unsure")).overall, 0);
  assert.deepEqual(new Set(Object.values(scoreAnswers(all("yes")).bands)), new Set(["ok"]));
  assert.deepEqual(new Set(Object.values(scoreAnswers(all("partly")).bands)), new Set(["mostly"]));
  assert.deepEqual(new Set(Object.values(scoreAnswers(all("no")).bands)), new Set(["work"]));
  assert.deepEqual(new Set(Object.values(scoreAnswers(all("unsure")).bands)), new Set(["ask"]));
  // Notice has two questions: Yes and No is 50 percent, Mostly in place; No and Partly is 25 percent, Needs work.
  const notice = READINESS_AREAS.find((area) => area.key === "notice");
  const half = { ...all("yes"), [questionKey(notice, 1)]: "no" };
  assert.equal(scoreAnswers(half).bands.notice, "mostly");
  const quarter = { ...all("yes"), [questionKey(notice, 0)]: "partly", [questionKey(notice, 1)]: "no" };
  assert.equal(scoreAnswers(quarter).bands.notice, "work");
});

test("the Children's data area counts only when the visitor says they serve children", () => {
  const withKids = scoreAnswers(all("yes", "yes"));
  const without = scoreAnswers(all("yes", "no"));
  assert.ok("children" in withKids.bands);
  assert.ok(!("children" in without.bands));
  assert.equal(withKids.areas.length, READINESS_AREAS.length);
  assert.equal(without.areas.length, READINESS_AREAS.length - 1);
  // Answers in the Children's area are ignored when it does not apply: the score is the same as if they were never given.
  const children = READINESS_AREAS.find((area) => area.children);
  const stray = { ...all("yes", "no"), [questionKey(children, 0)]: "no", [questionKey(children, 1)]: "no" };
  assert.equal(scoreAnswers(stray).overall, without.overall);
  // And it moves the score when it does apply.
  const failing = { ...all("yes", "yes"), [questionKey(children, 0)]: "no", [questionKey(children, 1)]: "no" };
  assert.equal(scoreAnswers(failing).overall, 94);
});

test("the gaps are the questions not answered Yes, the costliest first", () => {
  const answers = { ...all("yes"), [questionKey(READINESS_AREAS.find((a) => a.key === "security"), 0)]: "no", [questionKey(READINESS_AREAS.find((a) => a.key === "notice"), 0)]: "partly" };
  const { gaps } = scoreAnswers(answers);
  assert.equal(gaps.length, 2);
  assert.equal(gaps[0].area.key, "security");
  assert.equal(gaps[0].severity, 16 * 2);
  assert.equal(gaps[1].severity, 8 * 1);
  assert.equal(scoreAnswers(all("yes")).gaps.length, 0);
});

test("collectAnswers counts the questions still open", () => {
  assert.equal(collectAnswers("no", () => undefined).missing, 19);
  assert.equal(collectAnswers("yes", () => undefined).missing, 21);
  assert.equal(collectAnswers("yes", () => "maybe").missing, 21);
});

test("the catalogue is one list: nine problems then DPDPA, each with a unique slug", () => {
  assert.equal(SOLUTIONS.length, 10);
  assert.equal(new Set(SOLUTIONS.map((item) => slugOf(item.title))).size, 10);
  assert.equal(READINESS_AREAS.reduce((sum, area) => sum + area.weight, 0), 100);
});
