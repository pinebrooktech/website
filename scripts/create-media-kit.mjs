import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = join(root, "public");
const kit = join(root, "media-kit");
const iconSource = join(kit, "source", "pinebrook-infinity-original.png");
const wordmarkSource = join(source, "pinebrook_logo.png");

const ensure = (file) => mkdir(dirname(file), { recursive: true });
const save = async (image, file) => {
  await ensure(file);
  await image.png({ compressionLevel: 9 }).toFile(file);
};

const text = (width, height, title, subtitle, titleSize = 92) => Buffer.from(`
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="82%" cy="18%" r="78%"><stop stop-color="#0066D6" stop-opacity=".42"/><stop offset="1" stop-color="#0B1326" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#0B1326"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <rect x="${Math.round(width * .08)}" y="${Math.round(height * .76)}" width="${Math.round(width * .12)}" height="6" rx="3" fill="#5AC8FA"/>
  <text x="${Math.round(width * .08)}" y="${Math.round(height * .56)}" fill="#DAE2FD" font-family="Arial, sans-serif" font-size="${titleSize}" font-weight="700">${title}</text>
  <text x="${Math.round(width * .08)}" y="${Math.round(height * .68)}" fill="#C8D2E3" font-family="Arial, sans-serif" font-size="${Math.round(titleSize * .34)}" font-weight="500">${subtitle}</text>
</svg>`);

const originalIcon = await readFile(iconSource);
await rm(kit, { recursive: true, force: true });
await mkdir(kit, { recursive: true });
await mkdir(join(kit, "source"), { recursive: true });

const icon = sharp(originalIcon).trim({ background: "#00000000", threshold: 8 });
const wordmark = sharp(wordmarkSource).trim({ background: "#00000000", threshold: 8 });
const paddedMark = async (size) => {
  const inset = Math.max(4, Math.round(size * 0.06));
  return sharp({ create: { width: size, height: size, channels: 4, background: "#00000000" } }).composite([{
    input: await icon.clone().resize(size - inset * 2, size - inset * 2).png().toBuffer(),
    left: inset,
    top: inset,
  }]);
};
const lockupCanvas = async () => sharp({
  create: { width: 826, height: 302, channels: 4, background: "#00000000" },
}).composite([
  { input: await icon.clone().resize(212, 212).png().toBuffer(), left: 22, top: 40 },
  { input: await wordmark.clone().resize({ width: 570 }).png().toBuffer(), left: 252, top: 70 },
]);
const lockup = await lockupCanvas();

for (const size of [128, 256, 512, 1024]) {
  await save(await paddedMark(size), join(kit, "logos", "infinity-mark", `pinebrook-infinity-${size}.png`));
}
for (const width of [600, 1200, 2400]) {
  await save(lockup.clone().resize({ width }), join(kit, "logos", "full-lockup", `pinebrook-technologies-${width}w.png`));
}

await writeFile(join(kit, "source", "pinebrook-infinity-original.png"), originalIcon);
await save(await lockupCanvas(), join(kit, "source", "pinebrook-technologies-original.png"));

await writeFile(join(source, "logo.png"), originalIcon);
await sharp(originalIcon).webp({ quality: 90 }).toFile(join(source, "logo.webp"));
await save(await lockupCanvas(), join(source, "pinebrook.png"));
await (await lockupCanvas()).webp({ quality: 90 }).toFile(join(source, "pinebrook.webp"));

const full = await lockup.clone().resize({ width: 1080 }).png().toBuffer();
const mark = await icon.clone().resize(480, 480).png().toBuffer();
const social = async (file, width, height, asset, assetOptions, headline, subline, size) => {
  const background = await sharp(text(width, height, headline, subline, size)).png().toBuffer();
  await save(sharp(background).composite([{ input: asset, ...assetOptions }]), join(kit, "social", file));
};

await social("linkedin-1200x1200.png", 1200, 1200, full, { left: 96, top: 106 }, "", "", 1);
await social("facebook-meta-1200x630.png", 1200, 630, full, { left: 96, top: 78 }, "", "", 1);
await social("banner-21x9-2520x1080.png", 2520, 1080, mark, { left: 1770, top: 300 }, "AI Engineering. Global Operations.", "PineBrook Technologies", 92);
await social("landscape-16x9-1920x1080.png", 1920, 1080, mark, { left: 1270, top: 300 }, "AI Engineering. Global Operations.", "PineBrook Technologies", 72);
await social("portrait-1x4-1080x4320.png", 1080, 4320, full, { left: 90, top: 300 }, "PineBrook Technologies", "AI Engineering. Global Operations. Advisory.", 50);
await social("portrait-4x5-1080x1350.png", 1080, 1350, mark, { left: 552, top: 450 }, "AI Engineering.", "Global operations and advisory.", 52);

await writeFile(join(kit, "FONT-FAMILY.md"), `# PineBrook Technologies font family\n\n- **Display / headings:** Space Grotesk — 400, 500, 600, 700\n- **Body / interface:** Inter — 400, 500, 600\n- **Technical labels:** JetBrains Mono — 400, 500, 600\n\nUse the display face for headlines and the body face for all readable supporting copy. The exported logo artwork is image-based; do not recreate its lettering with a substitute font.\n`);
await writeFile(join(kit, "SOCIAL-META.md"), `# Social metadata\n\n## LinkedIn\n\n**Title:** AI Engineering, Global Operations & Advisory | PineBrook\n\n**Description:** PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.\n\n**Recommended image:** \`social/linkedin-1200x1200.png\`\n\n## Facebook\n\n**Title:** AI Engineering, Global Operations & Advisory | PineBrook\n\n**Description:** PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.\n\n**Recommended image:** \`social/facebook-meta-1200x630.png\`\n`);
await writeFile(join(kit, "README.md"), `# PineBrook Technologies media kit\n\nAll exports are derived from the supplied PineBrook artwork—no AI-generated imagery or substitute logo drawing.\n\n- \`logos/infinity-mark/\`: icon-only infinity logo in 128–1024 px sizes.\n- \`logos/full-lockup/\`: PineBrook Technologies lockup in 600–2400 px widths.\n- \`social/\`: ready-to-publish 1:1, 21:9 banner, Facebook Meta, 16:9, 1:4, and 4:5 compositions.\n- \`source/\`: unchanged source artwork for future exports.\n\nUse PNG exports over a transparent or dark background. Do not stretch assets; preserve their supplied aspect ratio.\n`);

console.log(`Created ${kit}`);
