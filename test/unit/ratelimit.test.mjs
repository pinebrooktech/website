// The public forms are limited per visitor. The key must come from the address the platform saw, never from a header the client controls.
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { limited } = await import("../../src/lib/ratelimit.ts");

const req = (headers) => new Request("http://localhost/api/x", { headers });

test("a rotating client-supplied first X-Forwarded-For value does not reset the limit", () => {
  // The client sends a fresh first value each time; the proxy appends the real peer last.
  const results = Array.from({ length: 12 }, (_, i) => limited(req({ "x-forwarded-for": `10.9.${i}.1, 203.0.113.7` }), "rot", 10));
  assert.deepEqual(results, [...Array(10).fill(false), true, true]);
});

test("the platform header wins over anything the client forwards", () => {
  const results = Array.from({ length: 5 }, (_, i) => limited(req({ "x-vercel-forwarded-for": "198.51.100.4", "x-forwarded-for": `1.1.1.${i}`, "x-real-ip": `2.2.2.${i}` }), "plat", 3));
  assert.deepEqual(results, [false, false, false, true, true]);
  // A different platform address has its own count.
  assert.equal(limited(req({ "x-vercel-forwarded-for": "198.51.100.5" }), "plat", 3), false);
});

test("x-real-ip is used when there is no platform header, and visitors do not share a count", () => {
  assert.equal(limited(req({ "x-real-ip": "192.0.2.1", "x-forwarded-for": "9.9.9.9" }), "real", 1), false);
  assert.equal(limited(req({ "x-real-ip": "192.0.2.1", "x-forwarded-for": "8.8.8.8" }), "real", 1), true);
  assert.equal(limited(req({ "x-real-ip": "192.0.2.2" }), "real", 1), false);
});

test("a longer window keeps counting past a minute's worth of calls", () => {
  const headers = { "x-real-ip": "192.0.2.50" };
  const results = Array.from({ length: 4 }, () => limited(req(headers), "win", 2, 10 * 60_000));
  assert.deepEqual(results, [false, false, true, true]);
});
