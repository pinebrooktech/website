import assert from "node:assert/strict";
import { test } from "node:test";
import { DPDPA_FROM, DPDPA_INBOX, inboxMail, routesToDpdpaInbox } from "../../src/lib/services/inbox.ts";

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
