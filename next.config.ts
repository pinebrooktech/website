import type { NextConfig } from "next";
import { APP_BASE, appPath } from "./src/lib/paths";

const APEX = "https://pinebrooktechnologies.com";
const dev = process.env.NODE_ENV !== "production";

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' https: wss:",
  "frame-src https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const common = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  pageExtensions: dev ? ["dev.tsx", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || process.env.BUILD_ID || "local" },
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/api/dpdpa/scans/\\[id\\]/pdf": [
      "./node_modules/@sparticuz/chromium/bin/**/*",
      "./node_modules/playwright-core/browsers.json",
      "./node_modules/@fontsource/inter/files/inter-latin-[4567]00-normal.woff2",
      "./node_modules/@fontsource/inter/files/inter-latin-ext-[467]00-normal.woff2",
      "./node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-[67]00-normal.woff2",
    ],
  },
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
  experimental: {
    staleTimes: { dynamic: 30, static: 300 },
    globalNotFound: true,
  },
  async redirects() {
    return [
      ...["id.pinebrooktechnologies.com", "accounts.pinebrooktechnologies.com"].map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `${APEX}${APP_BASE}/:path*`,
        permanent: true,
      })),
      { source: "/signin", destination: appPath("/signin"), permanent: true }, // app-path-ok
      { source: appPath("/home"), has: [{ type: "query", key: "connect", value: "(?<service>[A-Za-z0-9-]+)" }], destination: appPath("/services?request=:service#request"), permanent: false },
    ];
  },
  async headers() {
    return [
      { source: `/((?!${APP_BASE.slice(1)}(?:/|$)|api/).*)`, headers: [...common, { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Content-Security-Policy", value: CSP }] },
      {
        source: `${APP_BASE}/:path*`,
        headers: [
          ...common,
          { key: "Content-Security-Policy", value: CSP.replace("frame-ancestors 'self'", "frame-ancestors 'none'") },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: APP_BASE, headers: [...common, { key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/:path*", headers: [...common, { key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
