import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { Caller } from "./client";

export const VISITOR_COOKIE = "pb_scan";
const LIFETIME_S = 24 * 60 * 60;
export const MAX_STARTS_PER_HOUR = 20;
export const STARTS_PER_VISITOR = 3;

export const visitorCaller: Caller = { email: "web-visitor", admin: false };

export const ownerOf = (token: string) => `anon:${createHash("sha256").update(token).digest("hex")}`;

export async function visitorToken() {
  return (await cookies()).get(VISITOR_COOKIE)?.value ?? null;
}

export function newVisitorToken() {
  return randomBytes(24).toString("base64url");
}

export const visitorCookie = (token: string) => ({
  name: VISITOR_COOKIE,
  value: token,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: LIFETIME_S,
});
