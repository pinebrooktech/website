import "server-only";

/**
 * Only the site's own pages may call the public form endpoints. A request must carry an Origin (or, failing that,
 * a Referer) from one of these hosts; anything else gets 403 before any work is done.
 *
 * Allowed: the production domains, this deployment's own Vercel URLs (so previews work), localhost outside
 * production, and any extra origins listed comma-separated in ALLOWED_ORIGINS.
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

function requestOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") return origin;
  try {
    return new URL(request.headers.get("referer") ?? "").origin;
  } catch {
    return "";
  }
}

function isAllowed(origin: string): boolean {
  if (allowed.has(origin)) return true;
  return process.env.VERCEL_ENV !== "production" && process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

/** A 403 response when the caller is not one of the site's own pages, otherwise null. */
export function foreignOrigin(request: Request): Response | null {
  if (isAllowed(requestOrigin(request))) return null;
  return Response.json({ message: "Forbidden" }, { status: 403, headers: { Vary: "Origin" } });
}
