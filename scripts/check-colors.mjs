// Colour literals belong in src/styles/tokens.css. This scans src/ for arbitrary Tailwind colour classes (bg-[#0066d6], text-[#fff]/80 ...)
// and for hex literals anywhere else, and compares the per-file counts with scripts/colors-baseline.json.
//
//   fail   a file that is not in the baseline has any, or a baseline file's count went up
//   note   a count that went down (run with --update to lower the baseline; it only ever goes down)
//
// src/components/ui/** and src/styles/** (except tokens.css) must have none, baseline or not. Phase 7 empties the baseline.
// Comments are ignored. Anchors (href="#add"), url(#id) fragments and SVG ids are not colours and are not counted.
//
// Allow-list (never counted): src/styles/tokens.css, the sign-in email HTML (mail clients need inline hex), the boot banner's console
// colours (src/lib/boot.ts), and image/logo files (not scanned: only .ts, .tsx, .css, .mjs-free source is read).
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const BASELINE = join(root, "scripts", "colors-baseline.json");
const ALLOW = new Set(["src/styles/tokens.css", "src/lib/signin-email.ts", "src/lib/boot.ts"]);
const STRICT = [/^src\/components\/ui\//, /^src\/styles\/(?!tokens\.css$)/];
const EXT = /\.(tsx?|jsx?|css)$/;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (EXT.test(name)) yield p;
  }
}

const HEX = /(?<![\w&/.\[-])(?<!url\()(?<!href=")(?<!id=")#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![\w-])/g;

function count(text) {
  const code = text
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
  const bracket = (code.match(/\[#(?:[0-9a-fA-F]{3,8})\]/g) ?? []).length; // -[#hex] classes
  const loose = (code.match(HEX) ?? []).length; // every other hex literal
  return bracket + loose;
}

const found = {};
for (const file of walk(join(root, "src"))) {
  const rel = relative(root, file).split(sep).join("/");
  if (ALLOW.has(rel)) continue;
  const n = count(readFileSync(file, "utf8"));
  if (n) found[rel] = n;
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
const update = process.argv.includes("--update");
const init = process.argv.includes("--init");
const problems = [];
const improved = [];

for (const [file, n] of Object.entries(found)) {
  if (init && !STRICT.some((re) => re.test(file))) continue;
  if (STRICT.some((re) => re.test(file))) problems.push(`${file}: ${n} colour literal(s); this folder must have none (use tokens)`);
  else if (!(file in baseline)) problems.push(`${file}: ${n} colour literal(s) in a file that has none in the baseline (use tokens, or a Tailwind token class)`);
  else if (n > baseline[file]) problems.push(`${file}: ${n} colour literals, baseline allows ${baseline[file]}`);
  else if (n < baseline[file]) improved.push(`${file}: ${baseline[file]} -> ${n}`);
}
for (const file of Object.keys(baseline)) if (!(file in found)) improved.push(`${file}: ${baseline[file]} -> 0`);

if (update) {
  const next = Object.fromEntries(Object.entries(found).filter(([f]) => !STRICT.some((re) => re.test(f))).sort(([a], [b]) => a.localeCompare(b)));
  if (!existsSync(BASELINE) || process.argv.includes("--init")) writeFileSync(BASELINE, JSON.stringify(next, null, 2) + "\n");
  else {
    // only ever lower: keep the old number where the new one is higher
    const merged = Object.fromEntries(Object.entries(next).map(([f, n]) => [f, Math.min(n, baseline[f] ?? n)]));
    writeFileSync(BASELINE, JSON.stringify(merged, null, 2) + "\n");
  }
  console.log(`baseline written: ${Object.keys(JSON.parse(readFileSync(BASELINE, "utf8"))).length} files`);
}

const total = Object.values(found).reduce((a, b) => a + b, 0);
if (improved.length) console.log(`check:colors: lower than the baseline (run "npm run check:colors -- --update"):\n  ${improved.join("\n  ")}`);
if (problems.length) {
  console.error(`check:colors FAILED\n  ${problems.join("\n  ")}\nColour literals belong in src/styles/tokens.css.`);
  console.error(`remaining colour literals outside tokens: ${total} in ${Object.keys(found).length} files`);
  process.exit(1);
}
console.log(`check:colors ok. Remaining colour literals outside tokens.css: ${total} in ${Object.keys(found).length} files (Phase 7 empties the baseline).`);
