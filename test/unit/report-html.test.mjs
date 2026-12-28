import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./ts-alias-hooks.mjs", import.meta.url);

const { reportHtml } = await import("../../src/lib/dpdpa/report-html.ts");
const { contactDetails } = await import("../../src/lib/dpdpa/report-copy.ts");

const control = (id, category, severity, references) => ({ id, category, title: id, severity, references, in_force_from: "2027-05-13", detector: "x", why: "Why.", fix: "Fix." });
const result = (control_id, status, summary) => ({ control_id, status, confidence: "high", summary, evidence: [], details: {} });
const loads = (requests, cookies = []) => Object.fromEntries(["S1", "S2", "S3"].map((visit) => [visit, { seen: true, requests, cookies, first_t_ms: null }]));

const view = {
  report: {
    scan_id: "20261216_111136_shop_example",
    url: "https://shop.example",
    scanned_at: "2026-12-16T06:00:00Z",
    overall_score: 24,
    category_scores: { consent_trackers: 0, notice: 100 },
    coverage: [2, 3],
    results: [result("C-01", "GAP", "Trackers fired before consent."), result("C-02", "UNCLEAR", "No banner."), result("N-01", "PASS", "A notice is linked.")],
  },
  site: "shop.example",
  band: "Low Compliance",
  controls: {
    "C-01": control("C-01", "consent_trackers", "high", ["DPDP Act s.6(1)"]),
    "C-02": control("C-02", "consent_trackers", "high", ["DPDP Act s.6(1)"]),
    "N-01": control("N-01", "notice", "high", ["DPDP Act s.5(1)"]),
  },
  category_order: ["consent_trackers", "notice"],
  category_weights: { consent_trackers: 35, notice: 25 },
  scenarios: [],
  discovered_pages: {},
};
const grid = {
  banner_found: false,
  rows: [
    { vendor: "Meta / Facebook", category: "advertising", domains: [], cells: loads(0, ["_fbp"]) },
    { vendor: "Meta Pixel", category: "advertising", domains: [], cells: loads(2) },
    { vendor: "Hotjar", category: "session_replay", domains: [], cells: loads(0, ["_hjid"]) },
  ],
};
const render = (edition, env = {}) => reportHtml({ view, grid, history: [], now: new Date("2026-12-28T06:00:00Z"), fontCss: "", contact: contactDetails(env) }, edition);

test("the gap report asks for contact and leaves the plan, roadmap and fixes to the full report", () => {
  const gap = render("gap");
  const full = render("full");
  for (const paid of ["ACTION PLAN", "ROADMAP", "REMEDIATION DETAIL", "Decisions to make now", "Bottom line", "Pause session replay first"]) {
    assert.ok(full.includes(paid), `the full report lost ${paid}`);
    assert.ok(!gap.includes(paid), `the gap report gives away ${paid}`);
  }
  assert.match(gap, /Get your action plan\./);
  assert.match(gap, /Check this now: session replay\./);
  assert.match(gap, /Penalty up to ₹50 crore/);
  assert.match(gap, /mailto:sales@pinebrooktechnologies\.com/);
});

test("contact details come from the environment and only an https booking link is shown", () => {
  const shown = render("gap", { PINEBROOK_CONTACT_NAME: "Asha", PINEBROOK_BOOKING_URL: "https://book.example/dpdp" });
  assert.match(shown, /Asha/);
  assert.match(shown, /href="https:\/\/book\.example\/dpdp"/);
  assert.equal(contactDetails({ PINEBROOK_BOOKING_URL: "javascript:alert(1)" }).booking, "");
});

test("a cookie is not counted as another tool when the same company's tool loaded", () => {
  const gap = render("gap");
  assert.match(gap, /2 tracking tools loaded/);
  assert.ok(!gap.includes("Meta / Facebook"));
  assert.ok(gap.includes("Hotjar"));
});

test("the notice finding names only the parts the scan found missing", () => {
  const partial = structuredClone(view);
  partial.controls["N-05"] = control("N-05", "notice", "high", ["DPDP Act s.5(1)"]);
  const say = (summary) => {
    partial.report.results = [...view.report.results, result("N-05", "GAP", summary)];
    return reportHtml({ view: partial, grid, history: [], now: new Date("2026-12-28T06:00:00Z"), fontCss: "", contact: contactDetails({}) }, "full");
  };
  const some = say("Notice omits the right to complain to the Data Protection Board of India, and mentions exercising rights but gives no means to do it (email, link, form or settings)");
  assert.match(some, /Explain how users can use their rights and complain to the Data Protection Board/);
  assert.doesNotMatch(some, /how (to|users can) withdraw consent/);
  const all = say("Notice omits how to withdraw consent; how to exercise Data Principal rights; the right to complain to the Data Protection Board of India");
  assert.match(all, /Notice explains how to withdraw consent, use rights and complain/);
});

test("the flyer is one page with a call button and a mail button, and keeps the fixes back", () => {
  const flyer = render("flyer");
  assert.equal(flyer.split('class="page"').length - 1, 1);
  const links = [...flyer.matchAll(/<a href="([^"]+)"/g)].map(([, href]) => new URL(href.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code))));
  assert.equal(links.length, 2);
  assert.equal(links[0].hostname, "calendar.google.com");
  assert.equal(links[0].searchParams.get("add"), "dpdpa@pinebrooktechnologies.com");
  assert.equal(links[1].protocol + links[1].pathname, "mailto:dpdpa@pinebrooktechnologies.com");
  assert.match(links[1].searchParams.get("subject"), /shop\.example/);
  assert.match(flyer, /Connect with experts/);
  for (const paid of ["ACTION PLAN", "ROADMAP", "REMEDIATION DETAIL", "Decisions to make now"]) assert.ok(!flyer.includes(paid));
  assert.match(render("flyer", { PINEBROOK_BOOKING_URL: "https://book.example/dpdp" }), /href="https:&#47;&#47;book\.example|href="https:\/\/book\.example/);
});
