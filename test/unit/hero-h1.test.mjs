import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The home page h1 is fixed copy and markup. If this fails, restore the h1; do not edit the test to match.
const source = readFileSync(new URL("../../src/components/Hero.tsx", import.meta.url), "utf8");

test("the hero h1 keeps its exact markup and wording", () => {
  const match = source.match(/<h1\b[\s\S]*?<\/h1>/);
  assert.ok(match, "Hero.tsx has an h1");
  const normalised = match[0].replace(/\s+/g, " ");
  assert.equal(
    normalised,
    '<h1 id="hero-title" className="hero__title"> <span>Your Solutions Partner</span> <span>for Business Growth</span> </h1>',
  );
});

test("there is only one h1 in the hero", () => {
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
});
