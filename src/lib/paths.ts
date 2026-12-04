export const APP_BASE = "/id";

export function appPath(p: string): string {
  if (!p.startsWith("/") || p.startsWith("//")) throw new Error(`appPath expects a path that starts with a single "/", got "${p}"`);
  if (p === "/") return APP_BASE;
  if (p[1] === "?" || p[1] === "#") return `${APP_BASE}${p.slice(1)}`;
  return `${APP_BASE}${p}`;
}

export function inApp(pathname: string): boolean {
  return pathname === APP_BASE || pathname.startsWith(`${APP_BASE}/`);
}

export function safeAppPath(target: unknown, fallback: string = appPath("/home"), origin = "http://app.invalid"): string {
  if (typeof target !== "string" || target.startsWith("//") || target.includes("\\")) return fallback;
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
