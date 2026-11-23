import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Which build this is. Vercel gives each deployment its own id; the page bakes it in, and
  // /api/version reports the build now being served, so an open tab can tell it is out of date.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.BUILD_ID ?? "local" },
  // Compression. Vercel's CDN already answers with Brotli (then gzip) for HTML, RSC payloads, JavaScript and CSS, which is what keeps the
  // render-blocking bytes of the first paint small, so `compress` has no effect there. `next start` has gzip only: to self-host with Brotli,
  // put nginx or Caddy in front and set `compress: false`. `npm run check:brotli -- <page url>` shows what a deployment really sends.
  // The logos keep their file names, so they cannot be immutable: a day fresh, then a week of serving the old one while it refreshes.
  async headers() {
    return ["/logo.png", "/logo.webp"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }));
  },
};

export default nextConfig;
