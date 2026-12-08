import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);
const { isTestEmail, testAccount } = await import("../../src/lib/test-accounts.ts");

test("test accounts are off unless TEST_ACCOUNTS_ENABLED is exactly true", () => {
  const before = process.env.TEST_ACCOUNTS_ENABLED;
  try {
    for (const value of [undefined, "", "false", "1", "TRUE"]) {
      if (value === undefined) delete process.env.TEST_ACCOUNTS_ENABLED;
      else process.env.TEST_ACCOUNTS_ENABLED = value;
      assert.equal(testAccount("guest@abc.com"), null);
      assert.equal(testAccount("client@abc.com"), null);
    }
    process.env.TEST_ACCOUNTS_ENABLED = "true";
    assert.deepEqual(testAccount("guest@abc.com"), { code: "000000", role: "guest" });
    assert.deepEqual(testAccount("client@abc.com"), { code: "111111", role: "client" });
    assert.equal(testAccount("someone@abc.com"), null);
    assert.equal(testAccount("admin@pinebrooktechnologies.com"), null);
  } finally {
    if (before === undefined) delete process.env.TEST_ACCOUNTS_ENABLED;
    else process.env.TEST_ACCOUNTS_ENABLED = before;
  }
});

test("only the two fixed test addresses are recognised, whatever the flag", () => {
  assert.equal(isTestEmail("guest@abc.com"), true);
  assert.equal(isTestEmail("client@abc.com"), true);
  assert.equal(isTestEmail("GUEST@abc.com"), false);
  assert.equal(isTestEmail("guest@abc.co"), false);
});
