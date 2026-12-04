import type { VercelRequest, VercelResponse } from "./inquire";

/**
 * Only the site's own pages may call the form endpoints. A request must carry an Origin (or, failing
 * that, a Referer) from one of these hosts; anything else gets 403 before any work is done.
 *
 * Allowed: the production domains, this deployment's own Vercel URLs (so previews work), localhost
 * under `vercel dev`, and any extra origins listed comma-separated in ALLOWED_ORIGINS.
 */

const allowed = new Set(
  [
    "https://pinebrooktechnologies.com",
    "https://www.pinebrooktechnologies.com",
    ...[process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
      .filter(Boolean)
      .map((host) => `https://${host}`),
    ...(process.env.ALLOWED_ORIGINS ?? "").split(",").map((origin) => origin.trim()),
  ].filter(Boolean),
);

function requestOrigin(req: VercelRequest): string {
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin !== "null") return origin;
  try {
    return new URL(String(req.headers.referer ?? "")).origin;
  } catch {
    return "";
  }
}

function isAllowed(origin: string): boolean {
  if (allowed.has(origin)) return true;
  return process.env.VERCEL_ENV === "development" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

/** Returns true when the handler may go on; otherwise it has already answered (preflight or 403). */
export function guardOrigin(req: VercelRequest, res: VercelResponse): boolean {
  const origin = requestOrigin(req);
  res.setHeader("Vary", "Origin");
  if (!isAllowed(origin)) {
    res.status(403).json({ message: "Forbidden" });
    return false;
  }
  res.setHeader("Access-Control-Allow-Origin", origin);
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
    res.status(204).end();
    return false;
  }
  return true;
}
