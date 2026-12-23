import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);

const { can, hasFullReport } = await import("../../src/lib/access.ts");
const { enabledPacks, fullReportRequestText } = await import("../../src/lib/dpdpa/pack-request.ts");
const { PACKS } = await import("../../src/lib/dpdpa/guest-content.ts");

test("the full report needs the Full plan, a team role or an enabled pack", () => {
  assert.equal(hasFullReport("guest", []), false);
  assert.equal(hasFullReport("guest", ["monitor"]), true);
  for (const role of ["client", "employee", "admin", "super"]) assert.equal(hasFullReport(role, []), true);
});

test("every role can open the packs page", () => {
  for (const role of ["guest", "client", "employee", "admin", "super"]) assert.equal(can(role, "packs"), true);
});

test("an enabled pack brings the packs it includes and ignores unknown names", () => {
  assert.deepEqual([...enabledPacks([])], []);
  assert.deepEqual([...enabledPacks(["no-such-pack"])], []);
  for (const pack of PACKS) assert.ok(enabledPacks([pack.slug]).has(pack.slug));
});

test("the access request names the website", () => {
  assert.match(fullReportRequestText("doon.example"), /doon\.example/);
});
