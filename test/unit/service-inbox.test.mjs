import assert from "node:assert/strict";
import { test } from "node:test";
import { DPDPA_FROM, DPDPA_INBOX, acknowledgementMail, inboxMail, mailEnquiry, routesToDpdpaInbox } from "../../src/lib/services/inbox.ts";

test("DPDPA and beyond-catalogue requests route to the DPDPA inbox", () => {
  assert.equal(DPDPA_INBOX, "dpdpa@pinebrooktechnologies.com");
  assert.equal(DPDPA_FROM, "Pinebrook DPDPA Enquiries <dpdpa@pinebrooktechnologies.com>");
  assert.equal(routesToDpdpaInbox("dpdpa-compliance"), true);
  assert.equal(routesToDpdpaInbox("something-else"), true);
});

test("other catalogue services do not route to the DPDPA inbox", () => {
  assert.equal(routesToDpdpaInbox("high-it-costs"), false);
  assert.equal(routesToDpdpaInbox("manual-processes"), false);
  assert.equal(routesToDpdpaInbox(""), false);
});

test("inbox mail carries the reference, service, sender and message", () => {
  const mail = inboxMail({ ref: "Q-0007", topic: "DPDPA Compliance", name: "Asha", email: "asha@example.com", organisation: "Doon Retail", phone: "", message: "Upgrade the privacy pack." });
  assert.equal(mail.subject, "Service request Q-0007: DPDPA Compliance");
  assert.match(mail.text, /^Reference: Q-0007\nService: DPDPA Compliance\nName: Asha\nEmail: asha@example.com\nOrganisation: Doon Retail\nPhone: -\n\nUpgrade the privacy pack\.$/);
});

test("acknowledgement carries the reference number and the enquirer's first name", () => {
  const mail = acknowledgementMail({ ref: "Q-0009", name: "Asha" });
  assert.equal(mail.subject, "We have received your enquiry Q-0009");
  assert.equal(mail.text, "Hello Asha,\n\nThank you for contacting Pinebrook DPDPA Enquiries. We have received your enquiry, and our team will reply to this email address.\n\nYour reference number is Q-0009. Please quote it in any follow-up.\n\nPinebrook DPDPA Enquiries");
  assert.match(acknowledgementMail({ ref: "Q-0009", name: "" }).text, /^Hello,\n/);
});

const enquiry = { ref: "Q-0007", topic: "DPDPA Compliance", name: "Asha", email: "asha@example.com", organisation: "Doon Retail", phone: "", message: "Upgrade the privacy pack." };

const everything = { notify: true, acknowledge: true, greetByName: true };

test("an enquiry sends the acknowledgement to the enquirer and the notification to the inbox", async () => {
  const sent = [];
  await mailEnquiry(async (mail) => sent.push(mail), enquiry, everything);
  assert.deepEqual(sent.map((mail) => mail.to), ["asha@example.com", DPDPA_INBOX]);
  assert.deepEqual(sent.map((mail) => mail.replyTo), [DPDPA_INBOX, "asha@example.com"]);
  assert.deepEqual([...new Set(sent.map((mail) => mail.from))], [DPDPA_FROM]);
  assert.match(sent[0].text, /^Hello Asha,\n/);
  assert.match(sent[0].text, /Your reference number is Q-0007\./);
  assert.doesNotMatch(sent[0].text, /Upgrade the privacy pack/);
});

test("an enquiry without notification sends only the acknowledgement", async () => {
  const sent = [];
  await mailEnquiry(async (mail) => sent.push(mail), enquiry, { ...everything, notify: false });
  assert.deepEqual(sent.map((mail) => mail.to), ["asha@example.com"]);
});

test("an enquiry over the acknowledgement cap still notifies the inbox", async () => {
  const sent = [];
  await mailEnquiry(async (mail) => sent.push(mail), enquiry, { ...everything, acknowledge: false });
  assert.deepEqual(sent.map((mail) => mail.to), [DPDPA_INBOX]);
});

test("a public enquiry is acknowledged with a plain greeting, not the typed first name", async () => {
  const sent = [];
  await mailEnquiry(async (mail) => sent.push(mail), { ...enquiry, name: "Asha <a href=x>" }, { ...everything, greetByName: false });
  assert.match(sent[0].text, /^Hello,\n/);
  assert.doesNotMatch(sent[0].text, /Asha/);
});

test("a failed mail is logged and does not stop the others or throw", async (t) => {
  t.mock.method(console, "error", () => {});
  const sent = [];
  await assert.doesNotReject(
    mailEnquiry(async (mail) => {
      if (mail.to === DPDPA_INBOX) throw new Error("Mail service answered 500");
      sent.push(mail);
    }, enquiry, everything),
  );
  assert.deepEqual(sent.map((mail) => mail.to), ["asha@example.com"]);
});
