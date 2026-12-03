"use server";

import { redirect } from "next/navigation";
import { submitServiceRequest } from "@/lib/services/request";
import { Refusal, requirePermission } from "@/lib/session";
import { appPath } from "@/lib/paths";

const back = (query: Record<string, string>, hash = "request"): never => redirect(appPath(`/services?${new URLSearchParams(query)}#${hash}`));

/** A request from the Services hub. It lands in Queries and nowhere else. The website's "Request This Service" posts the same request. */
export async function sendRequest(form: FormData) {
  let user;
  try {
    user = await requirePermission("services", "Requests are not available to you.");
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  const result = await submitServiceRequest(user!, {
    service: String(form.get("service") ?? ""),
    message: String(form.get("message") ?? ""),
    organisation: String(form.get("organisation") ?? ""),
    phone: String(form.get("phone") ?? ""),
  });
  if (!result.ok) back({ request: result.request, error: result.error });
  else back({ sent: result.ref }, "requests");
}
