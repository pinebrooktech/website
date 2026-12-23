import "server-only";
import { revalidatePath } from "next/cache";
import { record } from "@/lib/audit";
import { addQuery, sentToday, type Query } from "@/lib/queries";
import type { Viewer } from "@/lib/session";
import { actorOf } from "@/lib/session";
import { GENERAL, SOLUTIONS, slugOf } from "./catalogue";
import { mailEnquiry, routesToDpdpaInbox } from "./inbox";
import { sendMail } from "@/lib/mail";
import { appPath } from "@/lib/paths";
import { after } from "next/server";

const DAILY_LIMIT = 10;

type RequestResult = { ok: true; ref: string; topic: string } | { ok: false; request: string; error: string };

export function acknowledgeQuery(query: Query) {
  after(() => mailEnquiry(sendMail, query, { notify: false, acknowledge: true, greetByName: true }));
}

export async function submitServiceRequest(
  user: Viewer,
  input: { service: string; message: string; organisation?: string; phone?: string },
): Promise<RequestResult> {
  const service = SOLUTIONS.find((item) => slugOf(item.title) === input.service);
  const request = service ? input.service : GENERAL;
  const message = String(input.message ?? "").trim().slice(0, 5000);
  const organisation = String(input.organisation ?? "").trim().slice(0, 160);
  const phone = String(input.phone ?? "").trim().slice(0, 40);
  const refuse = (error: string): RequestResult => ({ ok: false, request, error });
  if (!message) return refuse("Tell us what you need before sending.");
  if (phone && !/^[+\d][\d\s()-]{5,}$/.test(phone)) return refuse("The phone number should be digits, with an optional + and spaces.");
  if ((await sentToday(user.email)) >= DAILY_LIMIT) return refuse(`You have sent ${DAILY_LIMIT} requests today, the daily limit. Try again tomorrow.`);

  const topic = service?.title ?? "Something else";
  const query = await addQuery({
    source: "services",
    topic,
    name: user.name,
    email: user.email,
    organisation: organisation || user.organisationName || "",
    phone,
    message,
    data: { service: topic, message, organisation, phone, role: user.role, accountOrganisation: user.organisationName ?? null },
    submittedBy: user.email,
    submittedRole: user.role,
  });
  await record(actorOf(user), "queries.sent", query.ref, { topic });
  const enquiry = { ref: query.ref, topic, name: user.name, email: user.email, organisation: organisation || user.organisationName || "", phone, message };
  after(() => mailEnquiry(sendMail, enquiry, { notify: routesToDpdpaInbox(request), acknowledge: true, greetByName: true }));
  revalidatePath(appPath("/queries"));
  return { ok: true, ref: query.ref, topic };
}
