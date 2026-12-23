import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import chromium from "@sparticuz/chromium";
import { chromium as browsers } from "playwright-core";

const FACES = [
  { family: "Inter", slug: "inter", weights: [400, 500, 600, 700] },
  { family: "Source Serif 4", slug: "source-serif-4", weights: [600, 700] },
];

let fonts: Promise<string> | undefined;

async function readFonts() {
  const faces = FACES.flatMap(({ family, slug, weights }) =>
    weights.map(async (weight) => {
      const file = await readFile(join(process.cwd(), "node_modules", "@fontsource", slug, "files", `${slug}-latin-${weight}-normal.woff2`));
      return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${file.toString("base64")}) format('woff2')}`;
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
