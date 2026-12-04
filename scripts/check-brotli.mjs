import { get as httpGet } from "node:http";
import { get as httpsGet } from "node:https";
import { brotliDecompressSync, gunzipSync } from "node:zlib";

const page = process.argv[2];
if (!page) {
  console.error("Usage: npm run check:brotli -- <page url>");
  process.exit(2);
}

function fetchRaw(url) {
  const get = url.startsWith("https:") ? httpsGet : httpGet;
  return new Promise((resolve, reject) => {
    get(url, { headers: { "accept-encoding": "gzip, deflate, br", "user-agent": "check-brotli" } }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        const wire = Buffer.concat(chunks);
        const encoding = String(response.headers["content-encoding"] ?? "identity");
        const body = encoding === "br" ? brotliDecompressSync(wire) : encoding === "gzip" ? gunzipSync(wire) : wire;
        resolve({ status: response.statusCode, encoding, wire: wire.length, body });
      });
    }).on("error", reject);
  });
}

const main = await fetchRaw(page);
const html = main.body.toString("utf8");
const assets = [...new Set([...html.matchAll(/["'(](\/_next\/static\/[^"'()\s]+\.(?:css|js))/g)].map((match) => match[1]))];

const rows = [{ name: new URL(page).pathname, ...main }];
for (const path of assets) rows.push({ name: path.split("/").pop(), ...(await fetchRaw(new URL(path, page).href)) });

let bad = 0;
for (const row of rows) {
  const ok = row.status === 200 && row.encoding === "br";
  if (!ok) bad += 1;
  console.log(`${ok ? "br  " : "FAIL"}  ${String(row.status).padEnd(3)}  ${row.encoding.padEnd(8)}  ${String(row.wire).padStart(8)} B of ${String(row.body.length).padStart(8)} B  ${row.name}`);
}
const wire = rows.reduce((sum, row) => sum + row.wire, 0);
const raw = rows.reduce((sum, row) => sum + row.body.length, 0);
console.log(`\n${rows.length - bad}/${rows.length} Brotli. ${wire} B on the wire for ${raw} B of text.`);
process.exit(bad ? 1 : 0);
