import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Which build this is. Vercel gives each deployment its own id; the page bakes it in, and
  // /api/version reports the build now being served, so an open tab can tell it is out of date.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.BUILD_ID ?? "local" },
  // Pages a person has already opened are kept in the browser's memory for a short while, so going back to one, or to the one
  // they came from, is instant instead of another trip to the server. Any server action that saves something clears this cache (they
  // call revalidatePath), so what someone has just changed is never shown stale; only other people's changes can wait out the 30 seconds.
  experimental: { staleTimes: { dynamic: 30, static: 300 } },
  // Requests moved to Services: old Home links with ?connect=<service> land there with the service chosen. Done here so the answer is a real redirect.
  async redirects() {
    return [{ source: "/home", has: [{ type: "query", key: "connect", value: "(?<service>[A-Za-z0-9-]+)" }], destination: "/services?request=:service#request", permanent: false }];
  },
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
