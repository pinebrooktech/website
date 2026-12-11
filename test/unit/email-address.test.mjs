import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { isValidEmailAddress } = await import("../../src/lib/email-address.ts");

test("well-formed addresses on listed TLDs are accepted", () => {
  for (const value of [
    "name@example.com",
    "first.last+tag@sub.pinebrooktechnologies.com",
    "someone@example.co.in",
    "someone@example.xn--p1ai",
  ]) {
    assert.equal(isValidEmailAddress(value), true, value);
  }
});

test("reserved test domains are accepted", () => {
  for (const value of ["visitor@elsewhere.example", "a@b.test", "a@b.invalid", "a@b.localhost"]) {
    assert.equal(isValidEmailAddress(value), true, value);
  }
});

test("addresses on made-up TLDs are rejected", () => {
  for (const value of ["wkopqwidjqwqqefpkqowfopf@gmail.ciojdvwdv", "name@example.zzzz", "name@gmail.ciom"]) {
    assert.equal(isValidEmailAddress(value), false, value);
  }
});

test("malformed addresses are rejected", () => {
  for (const value of [
    "",
    "name",
    "name@",
    "@example.com",
    "a..b@example.com",
    ".a@example.com",
    "a.@example.com",
    "a b@example.com",
    "a@example",
    "a@-example.com",
    "a@example..com",
    "a@@example.com",
  ]) {
    assert.equal(isValidEmailAddress(value), false, value);
  }
});

test("addresses longer than 254 characters are rejected", () => {
  const local = "a".repeat(64);
  const domain = `${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(63)}.com`;
  assert.equal(isValidEmailAddress(`${local}@${domain}`), false);
});
