// Runs against the real src/lib/paths.ts (Node strips the types), so APP_BASE can change without this file changing.
import assert from "node:assert/strict";
import { test } from "node:test";
import { APP_BASE, appPath, inApp, safeAppPath } from "../../src/lib/paths.ts";

test("APP_BASE is a single-segment path with a leading slash and no trailing one", () => {
  assert.match(APP_BASE, /^\/[a-z0-9-]+$/);
});

test("appPath puts the prefix in front of workspace paths and keeps query and hash", () => {
  assert.equal(appPath("/home"), `${APP_BASE}/home`);
  assert.equal(appPath("/workflow/archived"), `${APP_BASE}/workflow/archived`);
  assert.equal(appPath("/readiness?check=a-1"), `${APP_BASE}/readiness?check=a-1`);
  assert.equal(appPath("/services?request=x#request"), `${APP_BASE}/services?request=x#request`);
  assert.equal(appPath("/uptime#incidents"), `${APP_BASE}/uptime#incidents`);
});

test("appPath of the root is the workspace root, with or without a query", () => {
  assert.equal(appPath("/"), APP_BASE);
  assert.equal(appPath("/?x=1"), `${APP_BASE}?x=1`);
  assert.equal(appPath("/#top"), `${APP_BASE}#top`);
});

test("appPath refuses anything that is not a path from the root", () => {
  for (const bad of ["home", "", "//evil.example/home", "https://evil.example/home"]) assert.throws(() => appPath(bad), /appPath expects/, bad);
});

test("inApp is true for the root and for paths under it, and nothing else", () => {
  assert.equal(inApp(APP_BASE), true);
  assert.equal(inApp(`${APP_BASE}/home`), true);
  assert.equal(inApp(`${APP_BASE}x/home`), false);
  assert.equal(inApp("/dpdpa/readiness"), false);
  assert.equal(inApp("/"), false);
});

test("safeAppPath follows same-origin paths under the workspace and nothing else", () => {
  const home = appPath("/home");
  assert.equal(safeAppPath(appPath("/workflow?x=1#y")), appPath("/workflow?x=1#y"));
  assert.equal(safeAppPath(appPath("/")), APP_BASE);
  assert.equal(safeAppPath("https://site.example" + appPath("/workflow"), home, "https://site.example"), appPath("/workflow"));
  for (const bad of [
    "/dpdpa/readiness",
    "/",
    "//evil.example/id/home",
    `/\\evil.example${APP_BASE}`,
    `https://evil.example${appPath("/home")}`,
    `${APP_BASE}x/home`,
    `${APP_BASE}/../dpdpa/readiness`,
    "javascript:alert(1)",
    "",
    null,
    undefined,
    42,
  ]) assert.equal(safeAppPath(bad), home, String(bad));
  assert.equal(safeAppPath("https://evil.example/x", "/fallback", "https://site.example"), "/fallback");
});
