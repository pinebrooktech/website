"use server";

import { Refusal, requirePermission } from "@/lib/session";
import { submitServiceRequest } from "./request";

export type ServiceRequestAnswer = { ok: true; ref: string; topic: string } | { ok: false; error: string };

/**
 * "Request This Service" on the website's solution cards, for a visitor who is signed in. It is the request /id/services posts
 * (submitServiceRequest), answered with the reference instead of a redirect, so the card can say so in place. The website reads
 * the session in the browser; here, on the server, the call is checked again, so a stale hint gets a refusal and nothing is sent.
 */
export async function requestService(input: { service: string; message: string }): Promise<ServiceRequestAnswer> {
  let user;
  try {
    user = await requirePermission("services", "Sign in to send a request.");
  } catch (error) {
    if (error instanceof Refusal) return { ok: false, error: error.message };
    throw error;
  }
  const result = await submitServiceRequest(user, { service: String(input?.service ?? ""), message: String(input?.message ?? "") });
  return result.ok ? result : { ok: false, error: result.error };
}
