import type { NextFetchEvent, NextRequest } from "next/server";
import { auth } from "@/auth";

const SESSION_COOKIE = /^(__Secure-)?authjs\.session-token(\.\d+)?=/;

const checkAccess = auth as unknown as (request: NextRequest, event: NextFetchEvent) => Promise<Response | undefined>;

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
  matcher: ["/id/:path*", "/api/audit/:path*", "/api/dpdpa/:path*", "/api/workflow/:path*"], // app-path-ok
};
