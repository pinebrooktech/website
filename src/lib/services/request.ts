import "server-only";
import { revalidatePath } from "next/cache";
import { record } from "@/lib/audit";
import { addQuery, sentToday } from "@/lib/queries";
import type { Viewer } from "@/lib/session";
import { actorOf } from "@/lib/session";
import { GENERAL, SOLUTIONS, slugOf } from "./catalogue";
import { DPDPA_FROM, DPDPA_INBOX, inboxMail, routesToDpdpaInbox } from "./inbox";
import { sendMail } from "@/lib/mail";
import { appPath } from "@/lib/paths";

const DAILY_LIMIT = 10;

type RequestResult = { ok: true; ref: string; topic: string } | { ok: false; request: string; error: string };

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
  if (routesToDpdpaInbox(request)) {
    try {
      await sendMail({
        from: DPDPA_FROM,
        to: DPDPA_INBOX,
        replyTo: user.email,
        ...inboxMail({ ref: query.ref, topic, name: user.name, email: user.email, organisation: organisation || user.organisationName || "", phone, message }),
      });
    } catch (error) {
      console.error("Service request not emailed to the DPDPA inbox:", error instanceof Error ? error.message : error);
    }
  }
  revalidatePath(appPath("/queries"));
  return { ok: true, ref: query.ref, topic };
}
