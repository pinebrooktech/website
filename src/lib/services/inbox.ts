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
