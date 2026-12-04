import "server-only";
import { createHash, randomBytes } from "node:crypto";

const SALT = randomBytes(16);
const WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

function visitor(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(SALT).update(address).digest("base64url").slice(0, 22);
}

export function limited(request: Request, bucket: string, limit: number) {
  const now = Date.now();
  if (hits.size > 5000) for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  const key = `${bucket}:${visitor(request)}`;
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}
