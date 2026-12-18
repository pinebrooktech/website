import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { REQUIREMENTS, OLD_SITE, NEW_SITE, FIXED, NO_LONGER_APPLY, STILL_OPEN, TO_DISCUSS, countResults, pointsLabel } = await import(
  "../../src/lib/dpdpa/uttaracare-reports.ts"
);

test("result counts match the two published reports", () => {
  assert.deepEqual(countResults("old"), { compliant: 6, notCompliant: 8, notEvident: 7, discuss: 1, notApplicable: 0 });
  assert.deepEqual(countResults("now"), { compliant: 11, notCompliant: 2, notEvident: 0, discuss: 1, notApplicable: 8 });
});

test("13 requirements changed: 5 fixed and 8 that no longer apply", () => {
  const changed = REQUIREMENTS.filter((r) => r.old !== r.now);
  assert.equal(changed.length, 13);
  assert.equal(FIXED.length, 5);
  assert.equal(NO_LONGER_APPLY.length, 8);
  assert.equal(STILL_OPEN.length, 2);
  assert.equal(TO_DISCUSS.length, 1);
});

test("scores, bands and domain points are the ones the reports state", () => {
  assert.equal(OLD_SITE.score, 27);
  assert.equal(OLD_SITE.band, "Low Compliance");
  assert.equal(NEW_SITE.score, 91);
  assert.equal(NEW_SITE.band, "Largely Compliant");
  assert.deepEqual(OLD_SITE.domains.map(pointsLabel), ["0 of 35", "14.29 of 25", "0 of 15", "0 of 15", "10 of 10"]);
  assert.deepEqual(NEW_SITE.domains.map(pointsLabel), ["Not applicable", "19.65 of 25", "15 of 15", "11.25 of 15", "10 of 10"]);
});

test("domain weights add up to 100 and every requirement belongs to a domain", () => {
  const names = new Set(OLD_SITE.domains.map((d) => d.name));
  assert.equal(OLD_SITE.domains.reduce((sum, d) => sum + d.weight, 0), 100);
  assert.ok(REQUIREMENTS.every((r) => names.has(r.domain)));
});
