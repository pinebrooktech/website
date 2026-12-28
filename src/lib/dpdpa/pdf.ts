import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import chromium from "@sparticuz/chromium";
import { chromium as browsers } from "playwright-core";

const FACES = [
  { family: "Inter", folder: "inter", file: "inter-latin", weights: [400, 500, 600, 700], range: "U+0-10FFFF" },
  { family: "Inter", folder: "inter", file: "inter-latin-ext", weights: [400, 600, 700], range: "U+20B9" },
  { family: "Source Serif 4", folder: "source-serif-4", file: "source-serif-4-latin", weights: [600, 700], range: "U+0-10FFFF" },
];

let fonts: Promise<string> | undefined;

async function readFonts() {
  const faces = FACES.flatMap(({ family, folder, file: name, weights, range }) =>
    weights.map(async (weight) => {
      const file = await readFile(join(process.cwd(), "node_modules", "@fontsource", folder, "files", `${name}-${weight}-normal.woff2`));
      return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${file.toString("base64")}) format('woff2');unicode-range:${range}}`;
    }),
  );
  return (await Promise.all(faces)).join("");
}

export const fontCss = () => (fonts ??= readFonts());

export async function htmlToPdf(html: string) {
  const browser = await browsers.launch(
    process.env.VERCEL ? { executablePath: await chromium.executablePath(), args: chromium.args } : { executablePath: process.env.CHROMIUM_PATH || undefined },
  );
  try {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.route("**/*", (route) => route.abort());
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    return await page.pdf({ preferCSSPageSize: true, printBackground: true });
  } finally {
    await browser.close();
  }
}
