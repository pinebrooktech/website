// Fails when a workspace path is written as a quoted literal outside src/lib/paths.ts. Workspace URLs must go through
// appPath() (src/lib/paths.ts), so the prefix can change in one place. appPath("/x") itself is the allowed form, and
// marketing /dpdpa/* pages are allowed.
//
//   npm run check:paths
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
// The workspace and everything that builds its URLs. The marketing site has its own routes and is not scanned.
const SCAN = ["src/app/(app)", "src/components/app", "src/lib", "src/auth.ts", "src/proxy.ts", "next.config.ts", "e2e"];
const SKIP = new Set(["src/lib/paths.ts"]);

const SEGMENTS = "home|workflow|queries|uptime|organisations|members|audit|settings|data|readiness|services|status|account|signin|id|dpdpa/new|dpdpa/scans|dpdpa/jobs|dpdpa/law|dpdpa";
// A string, template or selector that starts with one of those paths, or has one after href=" / href^=" / action=".
const QUOTED = new RegExp(`(?:["'\`]|href\\^?=\\\\?["']|action=\\\\?["'])/(?:${SEGMENTS})(?![A-Za-z0-9_-])`, "g");
// Marketing routes under /dpdpa (src/app/(marketing)/dpdpa): readiness, industries, organisations, professionals, resources, services/*.
const MARKETING = /^\/dpdpa\/(?:readiness|industries|organisations|professionals|resources|services)(?![A-Za-z0-9_-])/;

function* walk(path) {
  const full = join(ROOT, path);
  let info;
  try {
    info = statSync(full);
  } catch {
    return;
  }
  if (info.isFile()) {
    if (/\.(?:[cm]?[jt]sx?)$/.test(path)) yield path;
    return;
  }
  for (const name of readdirSync(full)) {
    if (name === "node_modules" || name === ".next") continue;
    yield* walk(join(path, name));
  }
}

const found = [];
for (const root of SCAN) {
  for (const file of walk(root)) {
    const name = relative(ROOT, join(ROOT, file)).split("\\").join("/");
    if (SKIP.has(name)) continue;
    readFileSync(join(ROOT, file), "utf8")
      .split("\n")
      .forEach((line, index) => {
        for (const match of line.matchAll(QUOTED)) {
          const path = line.slice(match.index + match[0].indexOf("/"));
          if (MARKETING.test(path)) continue;
          // appPath("/home") is the sanctioned form. A line marked app-path-ok is a deliberate literal (the proxy matcher, a legacy redirect source).
          if (line.slice(0, match.index).endsWith("appPath(") || line.includes("app-path-ok")) continue;
          found.push(`${name}:${index + 1}: ${line.trim().slice(0, 140)}`);
          break;
        }
      });
  }
}

if (found.length) {
  console.error(`Quoted workspace paths found (${found.length}). Build them with appPath() from src/lib/paths.ts:\n`);
  for (const line of found) console.error(`  ${line}`);
  process.exit(1);
}
console.log("No quoted workspace paths outside src/lib/paths.ts.");
