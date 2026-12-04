import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/check-static.mjs <build output file>");
  process.exit(2);
}

const lines = readFileSync(file, "utf8").split("\n");
const routes = [];
for (const line of lines) {
  const match = /^[\s┌├└│]*([○●ƒ◐])\s+(\/\S*)/u.exec(line);
  if (match) routes.push({ symbol: match[1], path: match[2] });
}
if (!routes.length) {
  console.error("No route table found in the build output.");
  process.exit(2);
}

const inApp = (path) => path === "/id" || path.startsWith("/id/") || path.startsWith("/api/") || path === "/_not-found";
const marketing = routes.filter((route) => !inApp(route.path));
const bad = marketing.filter((route) => route.symbol !== "○" && route.symbol !== "●");
console.log(`${marketing.length} marketing routes, ${marketing.length - bad.length} static.`);
if (bad.length) {
  for (const route of bad) console.error(`Not static: ${route.symbol} ${route.path}`);
  process.exit(1);
}
