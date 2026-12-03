/**
 * Every workspace URL is built here, so moving the workspace to another prefix is a change to APP_BASE alone.
 * src/proxy.ts keeps a literal copy in its matcher (a matcher must be static) and scripts/check-app-paths.mjs
 * fails CI when a quoted workspace path appears anywhere else.
 */
export const APP_BASE = "/id";

/** "/home?x=1#y" becomes "/id/home?x=1#y"; "/" is the workspace root. Only workspace paths go through here, never marketing or /api paths. */
export function appPath(p: string): string {
  if (!p.startsWith("/") || p.startsWith("//")) throw new Error(`appPath expects a path that starts with a single "/", got "${p}"`);
  if (p === "/") return APP_BASE;
  // "/?x=1" and "/#y" are the root with a query or a hash.
  if (p[1] === "?" || p[1] === "#") return `${APP_BASE}${p.slice(1)}`;
  return `${APP_BASE}${p}`;
}

/** Whether a pathname (no query) is the workspace root or something under it. */
export function inApp(pathname: string): boolean {
  return pathname === APP_BASE || pathname.startsWith(`${APP_BASE}/`);
}

/**
 * A redirect target that came from a form or a query string. Only same-origin paths under APP_BASE are accepted
 * ("//evil.example", "/\evil.example", other origins and marketing paths fall back); anything else gives `fallback`.
 */
export function safeAppPath(target: unknown, fallback: string = appPath("/home"), origin = "http://app.invalid"): string {
  if (typeof target !== "string" || target.startsWith("//") || target.includes("\\")) return fallback;
  // Auth.js passes callbackUrl as an absolute URL on our own origin; a plain path is read against the same origin.
  if (!target.startsWith("/") && !target.startsWith(`${origin}/`)) return fallback;
  let url: URL;
  try {
    url = new URL(target, origin);
  } catch {
    return fallback;
  }
  if (url.origin !== origin || !inApp(url.pathname)) return fallback;
  return `${url.pathname}${url.search}${url.hash}`;
}
