import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { decodeSetupKey, normaliseSetupKey, remainingMs, totpAt } = await import("../../src/lib/authenticator/totp.ts");
const { openWith, parseVaultKey, sealWith } = await import("../../src/lib/authenticator/vault.ts");

const RFC_SECRET = Buffer.from("12345678901234567890", "ascii");
const RFC_SECRET_BASE32 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

test("TOTP matches the RFC 6238 SHA-1 vectors (6 digits)", () => {
  const vectors = [
    [59, "287082"],
    [1111111109, "081804"],
    [1111111111, "050471"],
    [1234567890, "005924"],
    [2000000000, "279037"],
    [20000000000, "353130"],
  ];
  for (const [seconds, code] of vectors) assert.equal(totpAt(RFC_SECRET, seconds * 1000), code);
});

test("a setup key decodes to the RFC secret, ignoring case, spaces and padding", () => {
  assert.deepEqual(decodeSetupKey(normaliseSetupKey(RFC_SECRET_BASE32)), RFC_SECRET);
  assert.deepEqual(decodeSetupKey(normaliseSetupKey("gezd gnbv gy3t qojq gezd gnbv gy3t qojq====")), RFC_SECRET);
  assert.deepEqual(decodeSetupKey(normaliseSetupKey("gezd-gnbv-gy3t-qojq-gezd-gnbv-gy3t-qojq")), RFC_SECRET);
});

test("a setup key with bad characters or too few bytes is refused", () => {
  assert.equal(decodeSetupKey(normaliseSetupKey("GEZDGNBV1")), null);
  assert.equal(decodeSetupKey(normaliseSetupKey("GEZDG")), null);
  assert.equal(decodeSetupKey(normaliseSetupKey("")), null);
  assert.equal(decodeSetupKey(normaliseSetupKey(undefined)), null);
});

test("remaining time counts down within each 30-second period", () => {
  assert.equal(remainingMs(0), 30_000);
  assert.equal(remainingMs(29_999), 1);
  assert.equal(remainingMs(30_000), 30_000);
});

test("a code is constant within its period and changes on the next one", () => {
  assert.equal(totpAt(RFC_SECRET, 60_000), totpAt(RFC_SECRET, 89_999));
  assert.notEqual(totpAt(RFC_SECRET, 89_999), totpAt(RFC_SECRET, 90_000));
});

test("sealed secrets round-trip and are not stored in plain text", () => {
  const key = randomBytes(32);
  const sealed = sealWith(key, "c2VjcmV0");
  assert.equal(sealed.includes("c2VjcmV0"), false);
  assert.equal(openWith(key, sealed), "c2VjcmV0");
  assert.notEqual(sealWith(key, "x"), sealWith(key, "x"));
});

test("opening with the wrong key or a tampered value fails", () => {
  const key = randomBytes(32);
  const sealed = sealWith(key, "secret");
  assert.throws(() => openWith(randomBytes(32), sealed));
  const tampered = sealed.slice(0, -2) + (sealed.endsWith("AA") ? "BB" : "AA");
  assert.throws(() => openWith(key, tampered));
  assert.throws(() => openWith(randomBytes(32), "not-sealed"));
});

test("the vault key must be 32 bytes of base64", () => {
  assert.equal(parseVaultKey(undefined), null);
  assert.equal(parseVaultKey(randomBytes(16).toString("base64")), null);
  assert.equal(parseVaultKey(randomBytes(32).toString("base64"))?.length, 32);
});
