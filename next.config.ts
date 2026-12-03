import type { NextConfig } from "next";

const APEX = "https://pinebrooktechnologies.com";
const dev = process.env.NODE_ENV !== "production";

// Inline scripts exist on both sides (JSON-LD on the marketing pages, the app's boot script, Next's own bootstrap), so the policy
// allows 'unsafe-inline' for script and style and locks down everything that does not need it. Tighten with nonces later.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' https: wss:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const common = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  // Which build this is. Vercel gives each deployment its own id; the page bakes it in, and
  // /api/version reports the build now being served, so an open tab can tell it is out of date.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.BUILD_ID ?? "local" },
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
  experimental: {
    // Pages a person has already opened are kept in the browser's memory for a short while, so going back to one is instant.
    // Any server action that saves something clears this cache (they call revalidatePath), so only other people's changes can wait out the 30 seconds.
    staleTimes: { dynamic: 30, static: 300 },
    // Two root layouts (marketing and app), so the site-wide 404 lives in src/app/global-not-found.tsx.
    globalNotFound: true,
  },
  async redirects() {
    return [
      // The old hosts forward to the apex, under /id. Listed first so a host match wins over the path rules below.
      ...["id.pinebrooktechnologies.com", "accounts.pinebrooktechnologies.com"].map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `${APEX}/id/:path*`,
        permanent: true,
      })),
      { source: "/signin", destination: "/id/signin", permanent: true },
      // Requests moved to Services: old Home links with ?connect=<service> land there with the service chosen.
      { source: "/home", has: [{ type: "query", key: "connect", value: "(?<service>[A-Za-z0-9-]+)" }], destination: "/services?request=:service#request", permanent: false },
    ];
  },
  async headers() {
    return [
      // Marketing and everything else that is not the workspace or an API route.
      { source: "/((?!id(?:/|$)|api/).*)", headers: [...common, { key: "Content-Security-Policy", value: CSP }] },
      // The workspace and the APIs: never framed, never indexed.
      {
        source: "/id/:path*",
        headers: [
          ...common,
          { key: "Content-Security-Policy", value: CSP.replace("frame-ancestors 'self'", "frame-ancestors 'none'") },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: "/id", headers: [...common, { key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/:path*", headers: [...common, { key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
