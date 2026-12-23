import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { requestedPacks, packRequestText } = await import("../../src/lib/dpdpa/pack-request.ts");

const slugs = (packs) => packs.map((pack) => pack.slug);

test("a single pack is kept as chosen", () => {
  assert.deepEqual(slugs(requestedPacks(["monitor"])), ["monitor"]);
});

test("stacked add-ons are all kept, in catalogue order", () => {
  assert.deepEqual(slugs(requestedPacks(["training", "workspace-security", "contact-service"])), [
    "workspace-security",
    "training",
    "contact-service",
  ]);
});

test("Schools drops Website Privacy Fix because it already includes it", () => {
  assert.deepEqual(slugs(requestedPacks(["website-privacy-fix", "schools", "monitor"])), ["monitor", "schools"]);
});

test("Website Privacy Fix is kept without Schools", () => {
  assert.deepEqual(slugs(requestedPacks(["website-privacy-fix", "training"])), ["website-privacy-fix", "training"]);
});

test("unknown or missing slugs are ignored", () => {
  assert.deepEqual(requestedPacks(["nope"]), []);
  assert.deepEqual(requestedPacks([]), []);
});

test("request text names one pack, or lists several with and", () => {
  assert.equal(packRequestText(requestedPacks(["monitor"])), "I would like to talk about the PineBrook Monitor pack.");
  assert.equal(
    packRequestText(requestedPacks(["training", "contact-service", "workspace-security"])),
    "I would like to talk about the Email and Workspace Security, Staff DPDPA Training and Data Protection Contact packs.",
  );
});
