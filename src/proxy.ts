import type { NextFetchEvent, NextRequest } from "next/server";
import { auth } from "@/auth";

const SESSION_COOKIE = /^(__Secure-)?authjs\.session-token(\.\d+)?=/;

const checkAccess = auth as unknown as (request: NextRequest, event: NextFetchEvent) => Promise<Response | undefined>;

// Auth.js re-issues the session cookie on every request it checks. A request still in flight when
// someone signs out would put the cookie back, so here the session is only read. Only sign-in and
// sign-out set it, which makes a session last its full 400 days from sign-in.
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = await checkAccess(request, event);
  if (!response) return response;
  const cookies = response.headers.getSetCookie();
  if (cookies.some((cookie) => SESSION_COOKIE.test(cookie))) {
    response.headers.delete("set-cookie");
    for (const cookie of cookies) if (!SESSION_COOKIE.test(cookie)) response.headers.append("set-cookie", cookie);
  }
  return response;
}

export const config = {
  // Only the workspace and the signed-in APIs. Marketing pages, /api/auth, /api/cron, /api/version, /api/inquire* and /api/session/hint never
  // reach the proxy, so they stay static or public and Auth.js never decodes a cookie for them.
  // The first entry is APP_BASE from src/lib/paths.ts, written out because a matcher must be a static literal: change both together.
  matcher: ["/id/:path*", "/api/audit/:path*", "/api/dpdpa/:path*", "/api/workflow/:path*"], // app-path-ok
};
