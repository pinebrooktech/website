import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Which build this is. Vercel gives each deployment its own id; the page bakes it in, and
  // /api/version reports the build now being served, so an open tab can tell it is out of date.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.BUILD_ID ?? "local" },
};

export default nextConfig;
