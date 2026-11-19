"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { addQuery, sentToday } from "@/lib/queries";
import { GENERAL, SOLUTIONS, slugOf } from "@/lib/services/catalogue";
import { Refusal, actorOf, requirePermission } from "@/lib/session";

const DAILY_LIMIT = 10;

const back = (query: Record<string, string>): never => redirect(`/home?${new URLSearchParams(query)}#share`);

/** Connect or Share a Requirement, from the Services pane on Home. It lands in Queries and nowhere else. */
export async function sendRequest(form: FormData) {
  let user;
  try {
    user = await requirePermission("services", "Requests from Home are not available to you.");
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  const slug = String(form.get("service") ?? "");
  const service = SOLUTIONS.find((item) => slugOf(item.title) === slug);
  const connect = service ? slug : GENERAL;
  const message = String(form.get("message") ?? "").trim().slice(0, 5000);
  const organisation = String(form.get("organisation") ?? "").trim().slice(0, 160);
  const phone = String(form.get("phone") ?? "").trim().slice(0, 40);
  if (!message) back({ connect, error: "Tell us what you need before sending." });
  if (phone && !/^[+\d][\d\s()-]{5,}$/.test(phone)) back({ connect, error: "The phone number should be digits, with an optional + and spaces." });
  if ((await sentToday(user!.email)) >= DAILY_LIMIT) back({ connect, error: `You have sent ${DAILY_LIMIT} requests today, the daily limit. Try again tomorrow.` });

  const topic = service?.title ?? "Something else";
  const query = await addQuery({
    source: "services",
    topic,
    name: user!.name,
    email: user!.email,
    organisation: organisation || user!.organisationName || "",
    phone,
    message,
    data: { service: topic, message, organisation, phone, role: user!.role, accountOrganisation: user!.organisationName ?? null },
    submittedBy: user!.email,
    submittedRole: user!.role,
  });
  await record(actorOf(user!), "queries.sent", query.ref, { topic });
  revalidatePath("/queries");
  back({ sent: query.ref });
}
