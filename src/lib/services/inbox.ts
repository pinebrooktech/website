export const DPDPA_INBOX = "dpdpa@pinebrooktechnologies.com";

export const DPDPA_FROM = "Pinebrook DPDPA Enquiries <dpdpa@pinebrooktechnologies.com>";

export const routesToDpdpaInbox = (request: string) => request === "dpdpa-compliance" || request === "something-else";

export function inboxMail(input: { ref: string; topic: string; name: string; email: string; organisation: string; phone: string; message: string }) {
  const lines = [
    `Reference: ${input.ref}`,
    `Service: ${input.topic}`,
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Organisation: ${input.organisation || "-"}`,
    `Phone: ${input.phone || "-"}`,
    "",
    input.message,
  ];
  return { subject: `Service request ${input.ref}: ${input.topic}`, text: lines.join("\n") };
}

export function acknowledgementMail(input: { ref: string; name: string }) {
  return {
    subject: `We have received your enquiry ${input.ref}`,
    text: [
      input.name ? `Hello ${input.name},` : "Hello,",
      "",
      "Thank you for contacting Pinebrook DPDPA Enquiries. We have received your enquiry, and our team will reply to this email address.",
      "",
      `Your reference number is ${input.ref}. Please quote it in any follow-up.`,
      "",
      "Pinebrook DPDPA Enquiries",
    ].join("\n"),
  };
}

export type Mailer = (message: { from: string; to: string; replyTo: string; subject: string; text: string }) => Promise<void>;

type Enquiry = { ref: string; topic: string; name: string; email: string; organisation: string; phone: string; message: string };

type Delivery = { notify: boolean; acknowledge: boolean; greetByName: boolean };

export async function mailEnquiry(send: Mailer, enquiry: Enquiry, delivery: Delivery) {
  const mails: Parameters<Mailer>[0][] = [];
  if (delivery.acknowledge)
    mails.push({ from: DPDPA_FROM, to: enquiry.email, replyTo: DPDPA_INBOX, ...acknowledgementMail({ ref: enquiry.ref, name: delivery.greetByName ? enquiry.name : "" }) });
  if (delivery.notify) mails.push({ from: DPDPA_FROM, to: DPDPA_INBOX, replyTo: enquiry.email, ...inboxMail(enquiry) });
  const results = await Promise.allSettled(mails.map((mail) => send(mail)));
  for (const result of results) {
    if (result.status === "rejected") console.error(`Enquiry ${enquiry.ref} mail not sent:`, result.reason instanceof Error ? result.reason.message : result.reason);
  }
}
