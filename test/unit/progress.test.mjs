import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { progressOf } = await import("../../src/lib/dpdpa/progress.ts");
const { can } = await import("../../src/lib/access.ts");

const job = (status, events) => ({ status, events, scan_id: null, failure: null });
const event = (stage, state) => ({ stage, state, t_ms: 0, detail: {} });

test("a queued scan waits and shows no progress", () => {
  const progress = progressOf(job("queued", []));
  assert.equal(progress.target, 0);
  assert.equal(progress.label, "Waiting for the scanner");
});

test("finished stages add their weight and the working stage names the label", () => {
  const progress = progressOf(job("running", [event("start", "done"), event("S1", "done"), event("S2", "start")]));
  assert.equal(progress.target, 35);
  assert.equal(progress.label, "Visit 2, accepting it");
  assert.ok(progress.ceiling >= progress.target);
});

test("progress never reaches 100 before the scan completes", () => {
  const stages = ["start", "S1", "S2", "S3", "discovery", "analysis"].map((stage) => event(stage, "done"));
  assert.equal(progressOf(job("running", stages)).target, 99);
});

test("guests and clients see the packs, only guests see the guide", () => {
  for (const role of ["guest", "client"]) assert.equal(can(role, "packs"), true);
  for (const role of ["employee", "admin", "super"]) assert.equal(can(role, "packs"), false);
  assert.equal(can("guest", "learn"), true);
  for (const role of ["client", "employee", "admin", "super"]) assert.equal(can(role, "learn"), false);
});
