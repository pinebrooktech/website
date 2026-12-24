import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { APP_BASE, appPath } from "../src/lib/paths.ts";
import pg from "pg";
import { chromium } from "playwright";

const DATABASE_URL = process.env.E2E_DATABASE_URL;
const DPDP_SECRET = randomBytes(32).toString("hex");

const ACCOUNTS = {
  staff: { email: "priya@pinebrooktechnologies.com" },
  colleague: { email: "rahul@pinebrooktechnologies.com" },
  blocked: { email: "former@pinebrooktechnologies.com" },
  switcher: { email: "yashvardhan.singh@pinebrooktechnologies.com" },
  outsider: { email: "ananya@doonretail.example" },
  partner: { email: "guest@partner.example" },
  visitor: { email: "visitor@elsewhere.example" },
  hero: { email: "hero@elsewhere.example" },
  saver: { email: "saver@elsewhere.example" },
  requester: { email: "requester@elsewhere.example" },
  scanner: { email: "scanner@elsewhere.example" },
  owner: { email: "owner@pinebrooktechnologies.com" },
  deputy: { email: "deputy@pinebrooktechnologies.com" },
  retired: { email: "cloud@pinebrooktechnologies.com" },
  legacy: { email: "legacy.admin@old.example" },
  booker: { email: "meera@hillretail.example" },
  newcomer: { email: "newcomer@elsewhere.example", tour: true },
};

const LEGACY_IAM_SCHEMA = `
  create table organisations (
    id text primary key,
    name text not null,
    domain text unique,
    contact_email text not null default '',
    notes text not null default '',
    created_at timestamptz not null default now(),
    created_by text
  );
  create table iam_users (
    email text primary key,
    name text not null,
    role text not null default 'guest' check (role in ('guest', 'client', 'employee', 'admin')),
    organisation_id text references organisations (id) on delete set null,
    suspended boolean not null default false,
    created_at timestamptz not null default now(),
    last_seen_at timestamptz,
    updated_at timestamptz not null default now(),
    updated_by text
  );
  create index iam_users_organisation on iam_users (organisation_id);
  alter table organisations add column archived_at timestamptz;
`;

let target;
let app;
let appEnv;
let base;
let browser;
let db;
const mail = [];

async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

const dpdpCalls = [];

function scanReport(id, site, score) {
  const result = (control_id, status, summary) => ({
    control_id,
    status,
    confidence: "high",
    summary,
    evidence: [{ kind: "screenshot", path: "S1/screenshot.png", excerpt: "Home page before any choice" }],
    details: {},
  });
  return {
    report: {
      scan_id: id,
      url: `https://${site}/`,
      scanned_at: "2026-11-10T06:00:00Z",
      tool_version: "0.1.0",
      scan_location: "IN",
      overall_score: score,
      coverage: [3, 5],
      category_scores: { consent_trackers: 40, notice: 80 },
      children_data: "no",
      results: [
        result("C-01", "GAP", "Google Analytics fired before any choice was made."),
        result("C-02", "UNCLEAR", "No consent banner detected on website; unable to verify reject button."),
        result("C-03", "NOT_ASSESSABLE", "The site was not seen requesting consent."),
        result("N-01", "PASS", "A privacy notice is linked from every page."),
        {
          ...result("W-01", "INFO", "Served over HTTPS."),
          details: { third_party_domains: [{ domain: "cdn.example", category: "cdn", vendor: "Example CDN", requests: 4, scenarios: ["S1", "S2"], hosting_region_inferred: "IN" }] },
        },
      ],
      capture_problems: [],
    },
    site,
    band: "Partially Compliant",
    coverage_warning: null,
    controls: {
      "C-01": { id: "C-01", category: "consent_trackers", title: "No non-essential trackers before consent", severity: "high", references: ["DPDP Act s.6(1)"], in_force_from: "2027-05-13", detector: "x", why: "Consent must come first.", fix: "Load analytics only after the visitor accepts." },
      "C-02": { id: "C-02", category: "consent_trackers", title: "Reject is honoured", severity: "high", references: ["DPDP Act s.4(1)", "DPDP Act s.6(1)"], in_force_from: "2027-05-13", detector: "x", why: "Refusal must be respected.", fix: "Stop tags after a reject click." },
      "C-03": { id: "C-03", category: "consent_trackers", title: "Consent mechanism exists when trackers are used", severity: "medium", references: ["DPDP Act s.6(1)"], in_force_from: "2027-05-13", detector: "x", why: "Consent comes before tracking.", fix: "Add a consent banner.", manual_review_note: "Ask the owner." },
      "N-01": { id: "N-01", category: "notice", title: "Privacy notice is published", severity: "high", references: ["DPDP Act s.5(1)"], in_force_from: "2027-05-13", detector: "x", why: "People must be told.", fix: "Publish a notice." },
      "W-01": { id: "W-01", category: "informational", title: "Transport security and TLS posture", severity: "low", references: [], in_force_from: "2027-05-13", detector: "x", why: "Data in transit.", fix: "Serve over HTTPS." },
    },
    category_order: ["consent_trackers", "notice", "informational"],
    category_weights: { consent_trackers: 35, notice: 25, informational: 0 },
    scenarios: ["S1", "S2", "S3"].map((scenario) => ({ scenario, banner_found: false, blocked_suspected: false, screenshots: scenario === "S1" ? ["S1/screenshot.png"] : [] })),
    discovered_pages: { policy: `https://${site}/privacy`, contact: `https://${site}/contact` },
  };
}

const SCANS = {
  "scan-doon": scanReport("scan-doon", "www.doonretail.example", 55),
  "scan-other": scanReport("scan-other", "other.example", 90),
};
SCANS["scan-doon-old"] = structuredClone(SCANS["scan-doon"]);
Object.assign(SCANS["scan-doon-old"].report, { scan_id: "scan-doon-old", scanned_at: "2026-10-01T06:00:00Z", overall_score: 40 });
SCANS["scan-doon-old"].report.results.find((entry) => entry.control_id === "N-01").status = "GAP";
const summary = (view) => ({
  scan_id: view.report.scan_id,
  url: view.report.url,
  site: view.site,
  scanned_at: view.report.scanned_at,
  overall_score: view.report.overall_score,
  band: view.band,
  coverage: view.report.coverage,
  status_counts: { GAP: 1, PASS: 1 },
  strip: [["C-01", "GAP"], ["N-01", "PASS"]],
});
const jobs = new Map();

function dpdpApi(request, response, path) {
  const send = (status, body) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  };
  if (path === "/api/health") return send(200, { status: "ok", scans_enabled: true });
  const [header, claims, signature] = (request.headers.authorization ?? "").replace(/^Bearer /, "").split(".");
  const expected = createHmac("sha256", DPDP_SECRET).update(`${header}.${claims}`).digest("base64url");
  if (!signature || signature !== expected) return send(401, { error: { code: "unauthorised", message: "Bad token" } });
  const token = JSON.parse(Buffer.from(claims, "base64url").toString());
  if (token.iss !== "dpdp-frontend" || token.aud !== "dpdp-api" || !token.email.endsWith("@pinebrooktechnologies.com") || token.exp - token.iat > 300) {
    return send(403, { error: { code: "forbidden", message: "Bad claims" } });
  }
  dpdpCalls.push({ path, sub: token.sub, role: token.role });
  const url = new URL(path, "http://x");
  let match;
  if (url.pathname === "/api/scans") {
    const site = url.searchParams.get("site");
    return send(200, { items: Object.values(SCANS).filter((view) => !site || view.site === site).map(summary), next_cursor: null });
  }
  if ((match = url.pathname.match(/^\/api\/scans\/([^/]+)$/))) return SCANS[match[1]] ? send(200, SCANS[match[1]]) : send(404, { error: { code: "scan_not_found", message: "No such scan" } });
  if ((match = url.pathname.match(/^\/api\/scans\/([^/]+)\/trackers$/))) {
    return send(200, { banner_found: false, rows: [{ vendor: "Google Analytics", category: "analytics", domains: ["google-analytics.com"], cells: { S1: { seen: true, first_t_ms: 900, requests: 3, cookies: ["_ga"] }, S2: { seen: true, first_t_ms: 800, requests: 4, cookies: [] }, S3: { seen: true, first_t_ms: 700, requests: 2, cookies: [] } } }] });
  }
  if ((match = url.pathname.match(/^\/api\/scans\/([^/]+)\/evidence\/file$/))) {
    response.writeHead(200, { "content-type": "image/png", "x-evidence-verified": "match" });
    return response.end(Buffer.from("89504e470d0a1a0a", "hex"));
  }
  if (url.pathname === "/api/controls") return send(200, Object.values(SCANS["scan-doon"].controls));
  if (url.pathname === "/api/law") {
    return send(200, url.searchParams.getAll("ref").map((ref) => ({ ref, instrument: "act", number: "6", heading: null, text: `Text of ${ref}: consent must be free, specific, informed and unambiguous.` })));
  }
  if ((match = url.pathname.match(/^\/api\/scans\/([^/]+)\/gap-report$/))) {
    const view = SCANS[match[1]];
    if (!view) return send(404, { error: { code: "scan_not_found", message: "No such scan" } });
    const gaps = view.report.results.filter((entry) => entry.status === "GAP");
    const top = gaps.slice(0, 3);
    return send(200, {
      scan_id: view.report.scan_id,
      url: view.report.url,
      site: view.site,
      scanned_at: view.report.scanned_at,
      overall_score: view.report.overall_score,
      band: view.band,
      coverage: view.report.coverage,
      assessed: true,
      counts: { PASS: view.report.results.filter((entry) => entry.status === "PASS").length, GAP: gaps.length },
      top_gaps: top.map((entry) => ({ control_id: entry.control_id, title: view.controls[entry.control_id].title, category: view.controls[entry.control_id].category, severity: view.controls[entry.control_id].severity, references: view.controls[entry.control_id].references, recommendation: false })),
      gap_total: gaps.length,
      more_gaps: gaps.length - top.length,
      to_confirm: 0,
    });
  }
  if (url.pathname === "/api/jobs" && request.method === "POST") {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      const input = JSON.parse(body);
      const job = { job_id: `job-${jobs.size + 1}`, url: input.url, children_data: input.children_data, status: "running", created_at: new Date().toISOString(), started_at: null, finished_at: null, scan_id: null, failure: null, failure_reason: null, queue_position: null, events: [{ stage: "S1", state: "started", t_ms: 10, detail: {} }] };
      jobs.set(job.job_id, job);
      send(202, job);
    });
    return;
  }
  if (url.pathname === "/api/jobs") return send(200, [...jobs.values()]);
  if ((match = url.pathname.match(/^\/api\/jobs\/([^/]+)$/))) return jobs.has(match[1]) ? send(200, jobs.get(match[1])) : send(404, { error: { code: "job_not_found", message: "No such job" } });
  send(404, { error: { code: "not_found", message: path } });
}

const calendar = { busy: [], events: [], down: false };

function googleApi(request, response) {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    const send = (status, answer) => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(answer));
    };
    if (request.url === "/google/token") return send(200, { access_token: "e2e-token", expires_in: 3600 });
    if (calendar.down) return send(503, {});
    if (request.url.endsWith("/freeBusy")) return send(200, { calendars: { primary: { busy: calendar.busy } } });
    const event = JSON.parse(body);
    calendar.events.push(event);
    calendar.busy.push({ start: event.start.dateTime, end: event.end.dateTime });
    send(200, { id: `event-${calendar.events.length}`, hangoutLink: "https://meet.google.com/abc-defg-hij" });
  });
}

async function startTarget() {
  const server = createServer((request, response) => {
    if (request.url.startsWith("/dpdp/")) return dpdpApi(request, response, request.url.slice("/dpdp".length));
    if (request.url.startsWith("/google/")) return googleApi(request, response);
    if (request.url === "/mail") {
      let body = "";
      request.on("data", (chunk) => (body += chunk));
      request.on("end", () => {
        mail.push({ auth: request.headers.authorization, ...JSON.parse(body) });
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify({ id: `mail-${mail.length}` }));
      });
      return;
    }
    response.writeHead(404);
    response.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

async function startApp(env) {
  const port = await freePort();
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, CHROMIUM_PATH: chromium.executablePath(), ...env, PORT: String(port), AUTH_URL: `http://localhost:${port}` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (chunk) => (log += chunk));
  child.stderr.on("data", (chunk) => (log += chunk));
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error(`next start exited:\n${log}`);
    try {
      await fetch(`${url}/signin`);
      return { url, child, log: () => log };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`next start did not answer:\n${log}`);
}

const codeOf = (message) => message.text.match(/sign-in code is (\d{6})/)?.[1];

async function codeLogin(page, account) {
  await db.query("delete from signin_codes where email = $1", [account.email]).catch(() => {});
  const sentBefore = mail.length;
  await page.fill("input[name=email]", account.email);
  await page.getByRole("button", { name: "Receive Mail OTP" }).click();
  await page.locator("input[name=code]").waitFor();
  assert.equal(await text(page.locator("[role=status].ui-toast__text, .ui-toast__text").first()), "Check your email for the one-time code.", "the code step tells the visitor to check email");
  const message = mail.slice(sentBefore).find((entry) => entry.to?.[0] === account.email);
  assert.ok(message, `no code was emailed to ${account.email}`);
  assert.equal(message.subject, "PineBrook Accounts sign-in code");
  await page.fill("input[name=code]", codeOf(message));
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.waitForURL((url) => url.pathname !== appPath("/signin"));
  await page.waitForLoadState("networkidle");
  if (!account.tour) {
    await db.query("update iam_users set tour_done_at = now() where email = $1 and tour_done_at is null", [account.email]);
    await page.reload();
    await page.waitForLoadState("networkidle");
  }
}

async function signIn(account, first = appPath("/signin")) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto(`${base}${first}`);
  await codeLogin(page, account);
  return page;
}

const AREA_QUESTIONS = [["notice", 2], ["consent", 2], ["purpose", 2], ["retention", 2], ["rights", 2], ["security", 3], ["logging", 2], ["children", 2], ["vendors", 2], ["governance", 2]];
const ANSWER_LABEL = { yes: "Yes", partly: "Partly", no: "No", unsure: "Not sure" };

async function takeReadiness(page, { website, organisation, sector = "Healthcare", size = "S", kids = "no", answer = () => "yes" }) {
  await page.waitForLoadState("networkidle");
  if (website !== undefined) await page.getByLabel("Website address").fill(website);
  if (organisation) await page.getByLabel("Organisation (optional)").fill(organisation);
  await page.getByLabel("Sector").selectOption(sector);
  await page.getByLabel("People whose data you hold").selectOption(size);
  await page.getByLabel("Do you serve children (under 18)?").selectOption(kids === "yes" ? "Yes" : "No");
  await page.getByRole("button", { name: "Start the Assessment" }).click();
  let asked = 0;
  let step = 0;
  for (const [key, count] of AREA_QUESTIONS) {
    if (key === "children" && kids !== "yes") continue;
    await page.waitForFunction((n) => document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") === String(n), step);
    for (let q = 0; q < count; q++) {
      await page.locator("fieldset").nth(q).getByRole("button", { name: ANSWER_LABEL[answer(`${key}.${q}`)], exact: true }).click();
      asked++;
    }
    await page.getByRole("button", { name: /^(Next|See My Result)/ }).click();
    step++;
  }
  return asked;
}

const text = async (locator) => {
  await locator.waitFor({ state: "visible" });
  return (await locator.innerText()).replace(/\s+/g, " ").trim();
};

before(async () => {
  assert.ok(DATABASE_URL, "Set E2E_DATABASE_URL to a Postgres database the test may wipe.");
  const host = new URL(DATABASE_URL).hostname;
  assert.ok(
    ["localhost", "127.0.0.1", "::1"].includes(host) || process.env.E2E_ALLOW_REMOTE_DB === "1",
    `Refusing to wipe tables on ${host}. Use a local database, or set E2E_ALLOW_REMOTE_DB=1.`,
  );

  db = new pg.Pool({ connectionString: DATABASE_URL });
  await db.query(
    "drop table if exists queries, dpdpa_runs, app_modules, workflow_cards, signin_codes, audit_log, iam_users, organisations cascade",
  );
  await db.query(LEGACY_IAM_SCHEMA);
  await db.query("insert into iam_users (email, name, role) values ($1, 'Legacy Admin', 'admin')", [ACCOUNTS.legacy.email]);
  await db.query("insert into organisations (id, name) values ('legacy-co', 'Legacy Co')");
  await db.query("insert into iam_users (email, name, role, organisation_id) values ('buyer@legacy.example', 'Legacy Client', 'client', 'legacy-co')");

  target = await startTarget();
  appEnv = {
    NODE_ENV: "production",
    DATABASE_URL,
    AUTH_SECRET: randomBytes(32).toString("base64"),
    ADMIN_EMAILS: ACCOUNTS.staff.email,
    SUPER_EMAILS: ACCOUNTS.owner.email,
    DPDP_API_URL: `${target.url}/dpdp`,
    DPDP_API_AUTH_SECRET: DPDP_SECRET,
    ACCESS_BLOCKED_EMAILS: ACCOUNTS.blocked.email,
    ROLE_SWITCH_EMAILS: ACCOUNTS.switcher.email,
    RESEND_API_KEY: "e2e-resend-key",
    RESEND_API_URL: `${target.url}/mail`,
    MAIL_FROM: "PineBrook SignIn <sso@pinebrooktechnologies.com>",
  };
  app = await startApp(appEnv);
  base = app.url;
  browser = await chromium.launch();
  const revealed = (page) =>
    page.waitForFunction(() => !document.querySelector('div[hidden][id^="S:"], template[id^="B:"]'), null, { timeout: 15_000 });
  const settleNavigations = (page) => {
    const goto = page.goto.bind(page);
    page.goto = async (...args) => {
      const response = await goto(...args);
      await revealed(page);
      return response;
    };
  };
  const newContext = browser.newContext.bind(browser);
  let visitors = 0;
  browser.newContext = async (options = {}) => {
    const n = ++visitors;
    const context = await newContext({ ...options, extraHTTPHeaders: { "x-real-ip": `10.${n >> 8}.${n & 255}.1`, ...options.extraHTTPHeaders } });
    context.on("page", settleNavigations);
    return context;
  };
});

after(async () => {
  await browser?.close();
  app?.child.kill();
  await target?.close();
  await db?.end();
});

test("signed-out visitors reach only sign-in", async () => {
  for (const path of [appPath("/home"), appPath("/workflow")]) {
    const response = await fetch(`${base}${path}`, { redirect: "manual" });
    assert.equal(response.status, 307, path);
    assert.match(response.headers.get("location") ?? "", /\/signin/, path);
  }
  for (const path of ["/api/audit/export", "/api/dpdpa/scans/scan-doon/report", "/api/workflow/anything"]) {
    const response = await fetch(`${base}${path}`, { redirect: "manual" });
    assert.equal(response.status, 401, path);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/, path);
    assert.equal(response.headers.get("location"), null, path);
    assert.match((await response.json()).message, /Sign in/, path);
  }
});

test("the sign-in page says what it checks and shows the footer logos without certification badges or text", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}${APP_BASE}/signin`);
  assert.equal(await text(page.locator("h1")), "Check your DPDPA Readiness");
  const logos = page.locator(".trust-logos");
  assert.equal(await logos.locator("li").count(), 4);
  const names = (await logos.locator("[aria-label]").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")))).join(" | ");
  assert.match(names, /AWS/);
  assert.match(names, /Vercel/);
  assert.match(names, /Neon/);
  assert.match(names, /DPDPA/);
  assert.equal((await text(logos)).replace(/\s+/g, ""), "AWS", "logos and the AWS text mark only");
  assert.doesNotMatch(await text(page.locator("body")), /HIPAA|GDPR|SOC 1\b|SOC 2|ISO 27001|DPDPA compliant|Our hosting partners’ audits/);
  await page.close();
});

test("blocked addresses are never sent a code", async () => {
  const page = await browser.newPage();
  for (const account of [ACCOUNTS.blocked]) {
    const sentBefore = mail.length;
    await page.goto(`${base}${APP_BASE}/signin`);
    await page.fill("input[name=email]", account.email);
    await page.getByRole("button", { name: "Receive Mail OTP" }).click();
    await page
      .getByRole("status")
      .filter({ hasText: `If ${account.email} can sign in here` })
      .waitFor();
    assert.equal(mail.length, sentBefore, `${account.email} was sent a code`);
  }
  assert.equal(await page.getByRole("button", { name: "Continue with Google" }).count(), 0, "Google sign-in is gone");
  await page.close();
});

test("a staff address nobody has added is sent a code and gets no account until it signs in", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}${APP_BASE}/signin`);
  const sentBefore = mail.length;
  await page.fill("input[name=email]", "NOBODY@PINEBROOKTECHNOLOGIES.COM");
  await page.getByRole("button", { name: "Receive Mail OTP" }).click();
  await page.locator("input[name=code]").waitFor();
  assert.equal(mail.length, sentBefore + 1, "no code was sent to the staff address");
  assert.equal((await db.query("select 1 from iam_users where email like '%@pinebrooktechnologies.com'")).rowCount, 0);
  await page.close();

  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/members`);
  const add = admin.locator("section", { hasText: "Add someone before they sign in" }).locator("form");
  await add.locator("input[name=email]").fill(ACCOUNTS.colleague.email);
  await add.locator("select[name=role]").selectOption("employee");
  await add.getByRole("button", { name: "Add Person" }).click();
  await admin.locator("p[role=status]", { hasText: `Added ${ACCOUNTS.colleague.email} as employee` }).waitFor();
  await admin.context().close();
});

test("staff sign in with a code emailed to them", async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${base}${APP_BASE}/signin`);

  const sentBefore = mail.length;
  await page.fill("input[name=email]", ACCOUNTS.colleague.email.toUpperCase());
  await page.getByRole("button", { name: "Receive Mail OTP" }).click();
  await page.locator("input[name=code]").waitFor();
  assert.equal(mail.length, sentBefore + 1);
  const sent = mail.at(-1);
  assert.equal(sent.auth, "Bearer e2e-resend-key");
  assert.deepEqual(sent.to, [ACCOUNTS.colleague.email]);
  assert.equal(sent.subject, "PineBrook Accounts sign-in code");
  const code = codeOf(sent);
  assert.ok(code, `no code in the email: ${sent.text}`);
  assert.ok(!sent.subject.includes(code), "the code is in the subject");

  assert.equal(sent.text.split("\n")[0], `Your PineBrook Accounts sign-in code is ${code}`);
  assert.ok(sent.html, "the email has no HTML part");
  assert.ok(/(?:<span class="digit"[^>]*>\d<\/span>){6}/.test(sent.html), "the six boxes are not adjacent");
  assert.deepEqual([...sent.html.matchAll(/<span class="digit"[^>]*>(\d)<\/span>/g)].map((match) => match[1]), [...code]);
  assert.ok(sent.html.includes(`>Your PineBrook Accounts sign-in code is ${code}</div>`), "the sentence is not in the preheader");
  assert.ok(!/(?:src|href)=|url\(|https?:\/\//.test(sent.html), "opening the email fetches something");
  const view = await browser.newPage({ viewport: { width: 320, height: 640 } });
  await view.setContent(sent.html);
  const drawn = await view.evaluate(() => {
    const boxes = [...document.querySelectorAll(".digit")].map((box) => box.getBoundingClientRect());
    return {
      boxes: boxes.length,
      rows: new Set(boxes.map((box) => Math.round(box.top))).size,
      sideways: document.documentElement.scrollWidth - innerWidth,
      shown: document.body.innerText.replace(/\s+/g, " "),
    };
  });
  await view.close();
  assert.deepEqual({ boxes: drawn.boxes, rows: drawn.rows, sideways: drawn.sideways }, { boxes: 6, rows: 1, sideways: 0 });
  assert.ok(drawn.shown.includes(`sign-in code is ${code}`), `the code does not read as one number: ${drawn.shown}`);

  await page.getByRole("button", { name: "Resend OTP" }).click();
  await page.waitForLoadState("networkidle");
  assert.equal(mail.length, sentBefore + 1);

  const field = page.locator("input[name=code]");
  assert.equal(await page.locator(".code-boxes__cell").count(), 6);
  await field.pressSequentially("12a3-4");
  assert.equal(await field.inputValue(), "1234");
  assert.equal(await page.getByRole("button", { name: "Sign In" }).isDisabled(), true);
  await field.pressSequentially("5678");
  assert.equal(await field.inputValue(), "123456");
  assert.equal(await page.locator(".code-boxes__cell").allTextContents().then((cells) => cells.join("")), "123456");
  assert.equal(await page.getByRole("button", { name: "Sign In" }).isDisabled(), false);

  const wrong = code === "000000" ? "111111" : "000000";
  await page.fill("input[name=code]", wrong);
  await page.getByRole("button", { name: "Sign In" }).click();
  assert.match(await text(page.locator("p[role=alert]")), /wrong or has expired/);
  assert.equal(await field.inputValue(), "");

  await field.evaluate((el, pasted) => {
    const data = new DataTransfer();
    data.setData("text", pasted);
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, `Your code is ${code.slice(0, 3)} ${code.slice(3)}, valid for 10 minutes`);
  assert.equal(await field.inputValue(), code);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL(`${base}${APP_BASE}/home`);
  assert.match(await text(page.getByRole("navigation", { name: "Workspace" })), /Rahul/);
  await context.close();

  const again = await browser.newContext();
  const second = await again.newPage();
  await second.goto(`${base}${APP_BASE}/signin`);
  await second.fill("input[name=email]", ACCOUNTS.colleague.email);
  await second.getByRole("button", { name: "Receive Mail OTP" }).click();
  await second.fill("input[name=code]", code);
  await second.getByRole("button", { name: "Sign In" }).click();
  assert.match(await text(second.locator("p[role=alert]")), /wrong or has expired/);
  await again.close();
});

test("staff land on the dashboard with a session that lasts 400 days", async () => {
  const page = await signIn(ACCOUNTS.staff);
  assert.equal(new URL(page.url()).pathname, appPath("/home"));
  const session = (await page.context().cookies()).find((cookie) => cookie.name === "authjs.session-token");
  const days = (session.expires * 1000 - Date.now()) / 86_400_000;
  assert.ok(days > 399 && days <= 400, `session cookie lasts ${days.toFixed(1)} days`);
  assert.match(await text(page.locator("h1")), /^[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]+\.$/);
  assert.match(await text(page.locator("section", { hasText: "Your work" })), /No open cards are assigned to Priya/);
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/workflow"]`).count(), 1);
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/members"]`).count(), 1);
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/audit"]`).count(), 1);
  assert.match(await text(page.getByRole("navigation", { name: "Workspace" })), /Admin PineBrook Technologies/i);
  await page.context().close();
});

test("the workflow board creates, imports and moves cards, and the dashboard follows", async () => {
  const page = await signIn(ACCOUNTS.staff);
  await page.goto(`${base}${APP_BASE}/workflow`);

  await page.getByRole("button", { name: "New Card" }).click();
  await page.fill("input[name=title]", "Approval reminder email");
  await page.fill("input[name=assignees]", "Priya, Rahul");
  await page.fill("input[name=url]", "https://github.com/pinebrooktech/Accounts/issues/7");
  await page.getByRole("button", { name: "Create Card" }).click();
  await page.locator(".wf-panel").waitFor({ state: "detached" });

  await page.getByRole("button", { name: "Import Work" }).click();
  await page.fill(
    "textarea[name=rows]",
    ["Title\tDescription\tAssignees\tLink", "Export ledger\tGST columns\tpriya;Mohit\t", "Webhook retries\tBackoff on 5xx\t\t"].join("\n"),
  );
  await page.getByRole("button", { name: "Add To Board" }).click();
  await page.locator(".wf-panel").waitFor({ state: "detached" });
  await page.waitForLoadState("networkidle");

  const todo = page.locator('section[aria-label="To Do"]');
  assert.deepEqual(await todo.locator(".wf-title").allInnerTexts(), ["Approval reminder email", "Export ledger", "Webhook retries"]);

  const progress = page.locator('section[aria-label="In Progress"] .wf-list');
  await page.locator(".wf-card", { hasText: "Approval reminder email" }).dragTo(progress);
  await page.waitForTimeout(800);
  await page.locator(".wf-card", { hasText: "Webhook retries" }).dragTo(progress);
  await page.waitForTimeout(800);

  const { rows } = await db.query("select title, col, author_email from workflow_cards order by title");
  assert.deepEqual(
    rows.map((row) => `${row.title}:${row.col}`),
    ["Approval reminder email:progress", "Export ledger:todo", "Webhook retries:progress"],
  );
  assert.ok(rows.every((row) => row.author_email === ACCOUNTS.staff.email));

  await page.goto(`${base}${APP_BASE}/home`);
  const stats = await text(page.locator("main > section").first());
  assert.match(stats, /Your cards 2 1 in progress/i);
  assert.match(stats, /In progress 2 1 waiting in To Do/i);
  const work = await text(page.locator("section", { hasText: "Your work" }));
  assert.match(work, /Approval reminder email In Progress/);
  assert.match(work, /Export ledger To Do/);
  assert.match(await text(page.locator("section", { hasText: "Board activity" })), /Webhook retries · In Progress/);
  assert.match(await text(page.locator("section", { hasText: "Needs attention" })), /has nobody assigned Webhook retries, in progress/);
  await page.context().close();
});

test("a colleague sees the same board", async () => {
  const page = await signIn(ACCOUNTS.colleague);
  await page.goto(`${base}${APP_BASE}/workflow`);
  assert.deepEqual(await page.locator('section[aria-label="In Progress"] .wf-title').allInnerTexts(), [
    "Approval reminder email",
    "Webhook retries",
  ]);
  await page.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(page.locator("main > section").first()), /Your cards 1 1 in progress/i);

  assert.match(await text(page.getByRole("navigation", { name: "Workspace" })), /Employee/i);
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/members"]`).count(), 0);
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/audit"]`).count(), 0);
  await page.goto(`${base}${APP_BASE}/audit`);
  assert.match(await text(page.locator("main")), /Your role does not include this screen/);
  await page.goto(`${base}${APP_BASE}/organisations`);
  assert.equal(await page.getByRole("button", { name: "Add Organisation" }).count(), 1);
  assert.equal(await page.getByRole("button", { name: "Delete" }).count(), 0);
  assert.equal((await page.request.get(`${base}/api/audit/export`)).status(), 403);
  await page.context().close();
});

test("the removed uptime, service status and Data view modules are gone", async () => {
  const page = await signIn(ACCOUNTS.staff);
  for (const path of [appPath("/uptime"), appPath("/status"), appPath("/data")]) assert.equal((await page.goto(`${base}${path}`)).status(), 404, `${path} still answers`);
  assert.equal((await page.request.get(`${base}/api/cron/ping`)).status(), 404, "the scheduled check endpoint still answers");
  await page.goto(`${base}${APP_BASE}/home`);
  const nav = await text(page.getByRole("navigation", { name: "Workspace" }));
  assert.doesNotMatch(nav, /Uptime|Service status|Data view/);
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/uptime"], nav a[href="${APP_BASE}/status"], nav a[href="${APP_BASE}/data"]`).count(), 0);
  assert.doesNotMatch(await text(page.locator("main")), /Services up|Open incidents|monitors/i);
  await page.context().close();
});

test("a role switcher signs in unadded and changes role from the sidebar", async () => {
  const switcher = await signIn(ACCOUNTS.switcher);
  const nav = switcher.locator("nav[aria-label=Workspace]");
  const roles = nav.getByRole("group", { name: "Switch role" });
  assert.equal(await roles.getByRole("button", { name: "Employee" }).getAttribute("aria-pressed"), "true", "starts as an employee");
  assert.equal(await nav.locator(`a[href="${APP_BASE}/members"]`).count(), 0);
  assert.deepEqual(await roles.getByRole("button").allInnerTexts(), ["Customer", "Employee", "Admin"]);

  await roles.getByRole("button", { name: "Admin" }).click();
  await nav.locator(`a[href="${APP_BASE}/members"]`).waitFor();
  await roles.getByRole("button", { name: "Admin" }).evaluate((button) => (button.value = "super"));
  await Promise.all([
    switcher.waitForResponse((response) => response.request().method() === "POST" && response.url().startsWith(base)),
    roles.getByRole("button", { name: "Admin" }).click(),
  ]);
  assert.equal((await db.query("select role from iam_users where email = $1", [ACCOUNTS.switcher.email])).rows[0].role, "admin");
  const { rows: tried } = await db.query("select detail from audit_log where action = 'access.denied' and target = 'role switch' and actor_email = $1", [
    ACCOUNTS.switcher.email,
  ]);
  assert.deepEqual(tried.map((row) => row.detail.asked), ["super"]);
  await roles.getByRole("button", { name: "Admin" }).evaluate((button) => (button.value = `super\u0000${"x".repeat(5000)}`));
  await Promise.all([
    switcher.waitForResponse((response) => response.request().method() === "POST" && response.url().startsWith(base)),
    roles.getByRole("button", { name: "Admin" }).click(),
  ]);
  const { rows: oversized } = await db.query("select detail from audit_log where action = 'access.denied' and target = 'role switch' and actor_email = $1 order by id desc limit 1", [
    ACCOUNTS.switcher.email,
  ]);
  assert.equal(oversized[0].detail.asked, `super${"x".repeat(34)}`);
  await roles.getByRole("button", { name: "Admin" }).evaluate((button) => (button.value = "admin"));
  await roles.getByRole("button", { name: "Customer" }).click();
  await nav.locator(`a[href="${APP_BASE}/workflow"]`).waitFor({ state: "detached" });
  assert.equal(await roles.getByRole("button", { name: "Customer" }).getAttribute("aria-pressed"), "true");
  assert.match(await text(nav), /Customer · Free/i);
  await switcher.goto(`${base}${APP_BASE}/workflow`);
  assert.match(await text(switcher.locator("main")), /Your role does not include this screen/);
  await roles.getByRole("button", { name: "Employee" }).click();
  await switcher.getByRole("button", { name: "New Card" }).waitFor();

  const { rows } = await db.query("select detail from audit_log where action = 'iam.role_switched' and actor_email = $1 order by id", [ACCOUNTS.switcher.email]);
  assert.deepEqual(
    rows.map((row) => `${row.detail.from} to ${row.detail.to}`),
    ["Employee to Admin", "Admin to Customer", "Customer to Employee"],
  );
  await switcher.context().close();

  const colleague = await signIn(ACCOUNTS.colleague);
  assert.equal(await colleague.getByRole("group", { name: "Switch role" }).count(), 0);
  await colleague.context().close();
});

test("a new address signs in as a guest and sees nothing but their account", async () => {
  const page = await signIn(ACCOUNTS.outsider);
  assert.equal(new URL(page.url()).pathname, appPath("/home"));
  assert.doesNotMatch(await text(page.locator("main")), /Customer portal|You are signed in as a guest|Ask for any service and follow it here/);
  assert.match(await text(page.getByRole("navigation", { name: "Workspace" })), /Customer · Free/i);
  assert.equal(await page.locator("[aria-labelledby=services-preview] .chips li").count(), 6);
  assert.equal(await page.locator("[aria-labelledby=requests-preview]").count(), 0, "an empty requests card is shown");
  assert.match(await text(page.locator("[aria-labelledby=free-scans]")), /Free scans .*3 left/);
  assert.equal(await page.locator("main").getByRole("link", { name: "New Scan" }).count(), 1, "New Scan is on Home more than once");
  assert.match(await text(page.locator("[aria-labelledby=readiness-preview]")), /Readiness check .*Start the Check/);
  assert.match(await text(page.locator("[aria-labelledby=full-access]")), /Get full access .*Get Full Access/);
  await page.goto(`${base}${APP_BASE}/home?connect=manual-processes`);
  assert.equal(new URL(page.url()).pathname, appPath("/services"));
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/services"][aria-current="page"]`).count(), 1);
  assert.equal(await page.locator("section[aria-label=Services] .svc-tile").count(), 10);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.ui-dialog")?.open);
  await page.locator(".svc-tile", { hasText: "Manual Processes" }).locator("summary").click();
  assert.match(await text(page.locator(".svc-tile", { hasText: "Manual Processes" })), /secure local LLM pipelines/);
  await page.getByRole("link", { name: "Request Manual Processes" }).click();
  await page.waitForFunction(() => document.querySelector("dialog.ui-dialog")?.open);
  assert.equal(await page.inputValue("#request-form select[name=service]"), "manual-processes");
  await page.getByRole("button", { name: "Send Request" }).click();
  assert.equal(await page.locator("#request-form textarea[name=message]").evaluate((element) => element.validity.valueMissing), true);
  await page.fill("#request-form input[name=organisation]", "Doon Valley Retail");
  await page.fill("#request-form input[name=phone]", "+91 98765 43210");
  await page.fill("#request-form textarea[name=message]", "Our invoices are keyed in by hand from email.");
  await page.getByRole("button", { name: "Send Request" }).click();
  await page.waitForURL(/sent=Q-0001/);
  assert.match(await text(page.locator("#requests p[role=status]")), /Sent\. Q-0001 is with the PineBrook team/);
  assert.match(await text(page.locator('[data-request="Q-0001"]')), /Q-0001 Manual Processes .*New/);
  await page.getByRole("link", { name: "Share a Requirement" }).click();
  await page.waitForURL(/request=something-else/);
  assert.equal(await page.inputValue("#request-form select[name=service]"), "something-else");
  await page.fill("#request-form textarea[name=message]", "A warehouse app for six sites.");
  await page.getByRole("button", { name: "Send Request" }).click();
  await page.waitForURL(/sent=Q-0002/);
  await page.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(page.locator("[aria-labelledby=requests-preview]")), /Q-0002 Something else .*Q-0001 Manual Processes/);
  const { rows: sent } = await db.query("select source, topic, email, organisation, phone, message, data, submitted_role from queries order by id");
  assert.deepEqual(
    sent.map((entry) => [entry.source, entry.topic, entry.email, entry.submitted_role]),
    [
      ["services", "Manual Processes", ACCOUNTS.outsider.email, "guest"],
      ["services", "Something else", ACCOUNTS.outsider.email, "guest"],
    ],
  );
  assert.equal(sent[0].phone, "+91 98765 43210");
  assert.equal(sent[0].data.message, "Our invoices are keyed in by hand from email.");
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/readiness"]`).count(), 1, "guest misses the readiness check");
  assert.equal(await page.locator(`nav a[href="${APP_BASE}/dpdpa"]`).count(), 1, "guest misses the free scans");
  for (const path of [appPath("/workflow"), appPath("/workflow/archived"), appPath("/organisations"), appPath("/queries"), appPath("/members"), appPath("/audit"), appPath("/settings")]) {
    assert.equal(await page.locator(`nav a[href="${path}"]`).count(), 0, `guest sees ${path} in the menu`);
    const response = await page.goto(`${base}${path}`);
    if (path === appPath("/settings")) {
      assert.equal(response.status(), 404);
      assert.match(await text(page.locator("main")), /Page Not Found/);
    } else {
      assert.match(await text(page.locator("main")), /Your role does not include this screen/, `guest reached ${path}`);
    }
  }
  const { rows } = await db.query("select role from iam_users where email = $1", [ACCOUNTS.outsider.email]);
  assert.equal(rows[0].role, "customer");
  await page.context().close();
});

test("queries: the team works on requests, the website sends its forms, only Something else and DPDPA requests leave", async () => {
  const intake = (body) => fetch(`${base}/api/inquire`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify(body) });
  const form = (extra) => ({ firstname: "Test", companyName: "Test Co", phoneExtension: "+91", phoneNumber: "90000 00000", consent: true, ...extra });
  assert.equal((await fetch(`${base}/api/inquire`)).status, 405);
  assert.equal((await fetch(`${base}/api/inquire`, { method: "POST", headers: { origin: base }, body: "[1]" })).status, 400);
  assert.equal((await fetch(`${base}/api/inquire`, { method: "POST", headers: { "content-type": "application/json", origin: "https://elsewhere.example" }, body: JSON.stringify(form({ email: "a@b.example" })) })).status, 403, "another site posted a form");
  assert.equal((await fetch(`${base}/api/inquire`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form({ email: "a@b.example" })) })).status, 403, "a post with no origin was taken");
  assert.equal((await fetch(`${base}/api/inquire-status`, { method: "POST", headers: { "content-type": "application/json", origin: "https://elsewhere.example" }, body: "{}" })).status, 403, "another site read an enquiry status");
  assert.equal((await intake({ message: "No way to reach me", consent: true })).status, 400);
  assert.equal((await intake(form({ consent: false }))).status, 400, "an enquiry was taken without consent");
  assert.equal((await intake({ kind: "lead", email: "not-an-email", consent: true })).status, 400);
  for (const email of [undefined, "", "not-an-email"]) {
    const refused = await intake(form({ email }));
    assert.equal(refused.status, 400, `an enquiry was taken with email ${JSON.stringify(email)}`);
    assert.equal((await refused.json()).message, "A valid work email is required.");
  }
  await db.query("insert into queries (id, source, topic, email, created_at) values (9999, 'website', 'Old enquiry', 'old@past.example', now() - interval '91 days')");
  const website = await intake(
    form({ form: "contact", firstname: "Meera", lastname: "Joshi", email: "Meera@Hillside.example", companyName: "Hillside Schools", location: "Mussoorie", topic: "DPDPA Compliance", phoneNumber: "98765 43210" }),
  );
  assert.equal(website.status, 200);
  const sentBody = await website.json();
  assert.equal(sentBody.success, true);
  assert.equal(sentBody.ref, "Q-0003");
  assert.match(sentBody.track, /^[\w-]{20,}$/);
  const status = (ref, track) => fetch(`${base}/api/inquire-status`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify({ ref, track }) });
  assert.equal((await status("Q-0003", "")).status, 400);
  assert.equal((await status("Q-0003", "not-the-token-not-the-token")).status, 404);
  assert.equal((await status("Q-0001", sentBody.track)).status, 404, "a token opened someone else's request");
  assert.equal((await fetch(`${base}/api/inquire-status`)).status, 405);
  const initial = await (await status("Q-0003", sentBody.track)).json();
  assert.deepEqual(Object.keys(initial).sort(), ["label", "receivedAt", "ref", "repliedAt", "reply", "status"]);
  assert.equal(initial.label, "New");
  assert.equal((await db.query("select count(*)::int as n from queries where id = 9999")).rows[0].n, 0, "an expired enquiry was kept");
  const booking = await intake(
    form({
      form: "readiness-booking",
      firstname: "Kavya",
      lastname: "Rawat",
      email: "kavya@clinic.example",
      companyName: "Doon Clinic",
      phoneNumber: "98111 22233",
      topic: "DPDPA readiness check",
      page: "/dpdpa/readiness",
      details: { overallScore: "48%", areaScores: { Notice: "50% (Amber)", Consent: "25% (Red)" }, answers: { "Notice: The notice is offered in the languages your users use": "Partly" } },
    }),
  );
  assert.equal(booking.status, 200);
  const bookingBody = await booking.json();
  const posted = await intake(form({ firstname: "Arjun", companyName: "Arjun Traders", email: "arjun@traders.example", topic: "Talent Constraints" }));
  assert.equal(posted.status, 200);

  const team = await signIn(ACCOUNTS.colleague);
  assert.match(await text(team.locator("section", { hasText: "Needs attention" })), /5 new queries/);
  assert.equal(await team.locator(`nav a[href="${APP_BASE}/queries"]`).count(), 1);
  await team.goto(`${base}${APP_BASE}/queries`);
  assert.match(await text(team.locator("h2#list")), /5 queries/);
  const meera = team.locator('[data-query="Q-0003"]');
  assert.match(await text(meera), /DPDPA Compliance .*New .*Meera Joshi · meera@hillside\.example · Hillside Schools .*Website form/);
  await meera.locator("summary").click();
  for (const field of [/Location Mussoorie/, /Consent Given on the form/, /Form contact/]) assert.match(await text(meera), field);
  await meera.locator("textarea[name=reply]").fill("Thanks Meera, we will call on Monday.");
  await meera.locator("select[name=status]").selectOption("progress");
  await meera.getByRole("button", { name: "Save" }).click();
  assert.match(await text(team.locator("p[role=status]")), /Saved Q-0003/);
  const answeredVisitor = await (await status("Q-0003", sentBody.track)).json();
  assert.equal(answeredVisitor.label, "In progress");
  assert.equal(answeredVisitor.reply, "Thanks Meera, we will call on Monday.");
  assert.ok(answeredVisitor.repliedAt);
  assert.equal((await db.query("select track from queries where id = 3")).rows[0].track, sentBody.track);
  assert.doesNotMatch(await text(team.locator("main")), new RegExp(sentBody.track), "the token is on a team page");
  await team.goto(`${base}${APP_BASE}/queries`);
  assert.match(await text(team.locator('[data-query="Q-0004"]')), /Help requested/);
  assert.equal(typeof bookingBody.track, "string");
  const kavya = team.locator('[data-query="Q-0004"]');
  await kavya.locator("summary").click();
  assert.match(await text(kavya), /Readiness Overall score 48% .*Area scores Notice 50% \(Amber\) Consent 25% \(Red\)/);
  await team.goto(`${base}${APP_BASE}/queries?q=invoices`);
  const first = team.locator('[data-query="Q-0001"]');
  assert.equal(await team.locator("[data-query]").count(), 1);
  await first.locator("summary").click();
  assert.match(await text(first), /Signed in as ananya@doonretail\.example \(guest\)/);
  await first.locator("select[name=status]").selectOption("answered");
  await first.locator("input[name=owner]").fill(ACCOUNTS.colleague.email);
  await first.locator("textarea[name=reply]").fill("Called them; proposal on Friday.");
  await first.locator("textarea[name=notes]").fill("Internal: budget is tight.");
  await first.getByRole("button", { name: "Save" }).click();
  assert.match(await text(team.locator("p[role=status]")), /Saved Q-0001/);
  assert.match(new URL(team.url()).search, /q=invoices/);
  await team.goto(`${base}${APP_BASE}/queries`);
  assert.equal(await team.locator('[data-query="Q-0001"]').count(), 0);
  await team.goto(`${base}${APP_BASE}/queries?view=answered`);
  assert.equal(await team.locator('[data-query="Q-0001"]').count(), 1);
  await team.goto(`${base}${APP_BASE}/queries`);
  const arjun = team.locator('[data-query="Q-0005"]');
  await arjun.locator("summary").click();
  assert.equal(await arjun.getByRole("button", { name: "Delete" }).count(), 0);
  await arjun.getByRole("button", { name: "Archive Q-0005" }).click();
  assert.match(await text(team.locator("p[role=status]")), /Archived Q-0005/);
  await team.context().close();

  const guest = await signIn(ACCOUNTS.outsider);
  await guest.goto(`${base}${APP_BASE}/services`);
  assert.match(await text(guest.locator('[data-request="Q-0001"]')), /Q-0001 Manual Processes .*Answered .*PineBrook replied on .* Called them; proposal on Friday\./);
  await guest.context().close();

  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/queries?view=archived`);
  const archived = admin.locator('[data-query="Q-0005"]');
  await archived.locator("summary").click();
  await archived.getByRole("button", { name: "Delete" }).click();
  assert.match(await text(admin.locator("p[role=status]")), /Deleted Q-0005/);
  await admin.context().close();
  const { rows } = await db.query("select action from audit_log where action like 'queries.%' order by id");
  assert.deepEqual([...new Set(rows.map((row) => row.action))], ["queries.sent", "queries.received", "queries.expired", "queries.updated", "queries.archived", "queries.deleted"]);
  const outbound = JSON.stringify(mail);
  for (const words of ["invoices are keyed", "three schools", "Hillside"]) assert.ok(!outbound.includes(words), `"${words}" left the app`);
  const inbox = mail.filter((entry) => JSON.stringify(entry).includes("warehouse app"));
  assert.ok(inbox.length >= 1, "a Something else request was not emailed to the DPDPA inbox");
  assert.ok(inbox.every((entry) => entry.to?.[0] === "dpdpa@pinebrooktechnologies.com"), "a Something else request left for another address");
});

test("an admin adds organisations, and people from their domains become clients", async () => {
  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(admin.locator("section", { hasText: "Needs attention" })), /1 customer is on the Free plan/);

  await admin.goto(`${base}${APP_BASE}/organisations`);
  const add = admin.locator("section", { hasText: "Add an organisation" });
  await add.locator("input[name=name]").fill("Doon Valley Retail");
  await add.locator("input[name=domain]").fill("doonretail.example");
  await add.locator("input[name=contact]").fill(ACCOUNTS.colleague.email);
  await admin.getByRole("button", { name: "Add Organisation" }).click();
  assert.match(await text(admin.locator("p[role=status]")), /Added Doon Valley Retail\. 1 customer from doonretail\.example joined it, on the Full plan\./);

  await add.locator("input[name=name]").fill("Partner Co");
  await add.locator("input[name=domain]").fill("partner.example");
  await admin.getByRole("button", { name: "Add Organisation" }).click();
  await admin.locator("p[role=status]").filter({ hasText: "Added Partner Co." }).waitFor();

  await add.locator("input[name=name]").fill("Taken");
  await add.locator("input[name=domain]").fill("doonretail.example");
  await admin.getByRole("button", { name: "Add Organisation" }).click();
  assert.match(await text(admin.locator("p[role=alert]")), /already belongs to Doon Valley Retail/);
  await admin.context().close();

  const outsider = await signIn(ACCOUNTS.outsider);
  assert.match(await text(outsider.getByRole("navigation", { name: "Workspace" })), /Customer · Full Doon Valley Retail/i);
  const main = await text(outsider.locator("main"));
  assert.match(main, /Doon Valley Retail/);
  assert.equal(await outsider.locator('[data-home=organisation] li[title*="ananya@doonretail.example"]').count(), 1, "the client's own person is not on their card");
  assert.doesNotMatch(main, /Partner Co/);
  assert.equal(await outsider.locator("main").getByRole("link", { name: "New Scan" }).count(), 1, "New Scan is on Home more than once");
  assert.match(await text(outsider.locator("[data-usage]")), /This month · 0 scans · 0 checks/);
  assert.match(await text(outsider.locator("[aria-labelledby=requests-preview]")), /Q-0002 Something else .*Q-0001 Manual Processes/);
  for (const id of ["dpdpa-preview", "readiness-preview"]) assert.equal(await outsider.locator(`[aria-labelledby=${id}]`).count(), 0, `an empty ${id} card is shown`);
  await outsider.goto(`${base}${APP_BASE}/organisations`);
  assert.match(await text(outsider.locator("main")), /Your role does not include this screen/);
  await outsider.context().close();

  const partner = await signIn(ACCOUNTS.partner);
  assert.match(await text(partner.getByRole("navigation", { name: "Workspace" })), /Customer · Full Partner Co/i);
  await partner.context().close();
});

test("an admin changes roles and suspends people", async () => {
  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/members`);
  assert.match(await text(admin.locator(`tr[data-email="${ACCOUNTS.staff.email}"]`)), /Admin · ADMIN_EMAILS/);

  const partnerRow = admin.locator(`tr[data-email="${ACCOUNTS.partner.email}"]`);
  await partnerRow.locator("select[name=role]").selectOption("employee");
  await partnerRow.getByRole("button", { name: "Save" }).click();
  assert.match(await text(admin.locator("p[role=status]")), /guest@partner\.example is now employee/);
  const { rows } = await db.query("select role, organisation_id from iam_users where email = $1", [ACCOUNTS.partner.email]);
  assert.deepEqual(rows[0], { role: "employee", organisation_id: null });

  const partner = await signIn(ACCOUNTS.partner);
  assert.equal(await partner.locator(`nav a[href="${APP_BASE}/workflow"]`).count(), 1);

  await admin.locator(`tr[data-email="${ACCOUNTS.partner.email}"]`).getByRole("button", { name: "Suspend" }).click();
  await admin.locator("p[role=status]").filter({ hasText: "is suspended" }).waitFor();
  await partner.reload();
  assert.match(await text(partner.locator("main")), /can no longer use PineBrook Accounts/);
  assert.equal(await partner.getByRole("navigation", { name: "Workspace" }).count(), 0);

  const sentBefore = mail.length;
  const fresh = await browser.newPage();
  await fresh.goto(`${base}${APP_BASE}/signin`);
  await fresh.fill("input[name=email]", ACCOUNTS.partner.email);
  await fresh.getByRole("button", { name: "Receive Mail OTP" }).click();
  await fresh.getByRole("status").filter({ hasText: "can sign in here" }).waitFor();
  assert.equal(mail.length, sentBefore);
  await fresh.close();

  await admin.locator(`tr[data-email="${ACCOUNTS.partner.email}"]`).getByRole("button", { name: "Reinstate" }).click();
  await admin.locator("p[role=status]").filter({ hasText: "can sign in again" }).waitFor();
  await partner.reload();
  assert.equal(await partner.locator(`nav a[href="${APP_BASE}/workflow"]`).count(), 1);
  await partner.context().close();

  const add = admin.locator("section", { hasText: "Add someone before they sign in" });
  await add.locator("input[name=email]").fill("new.admin@elsewhere.example");
  await add.locator("select[name=role]").selectOption("admin");
  await admin.getByRole("button", { name: "Add Person" }).click();
  await admin.locator("p[role=status]").filter({ hasText: "Added new.admin@elsewhere.example as admin" }).waitFor();
  await admin.context().close();
});

test("the team adds, edits and archives; only admins delete", async () => {
  const team = await signIn(ACCOUNTS.colleague);

  await team.goto(`${base}${APP_BASE}/workflow`);
  await team.locator(".wf-card", { hasText: "Export ledger" }).click();
  const panel = team.locator(".wf-panel");
  assert.equal(await panel.getByRole("button", { name: "Delete" }).count(), 0);
  await panel.locator("input[name=title]").fill("Export ledger to Tally");
  await panel.getByRole("button", { name: "Save Changes" }).click();
  await team.locator(".wf-status").filter({ hasText: "Card saved." }).waitFor();
  await panel.getByRole("button", { name: "Archive" }).click();
  await team.locator(".wf-status").filter({ hasText: "Archived" }).waitFor();
  assert.equal(await team.locator(".wf-card", { hasText: "Export ledger" }).count(), 0);
  const [{ id }] = (await db.query("select id from workflow_cards where title = 'Export ledger to Tally' and archived_at is not null")).rows;

  await team.goto(`${base}${APP_BASE}/workflow/archived`);
  const archivedCard = team.locator(`tr[data-card="${id}"]`);
  assert.match(await text(archivedCard), /Export ledger to Tally/);
  assert.equal(await archivedCard.getByRole("button", { name: "Delete" }).count(), 0);
  await archivedCard.getByRole("button", { name: "Restore" }).click();
  await team.locator("p[role=status]").filter({ hasText: `Restored ${id}` }).waitFor();
  await team.goto(`${base}${APP_BASE}/workflow`);
  assert.equal(await team.locator(".wf-card", { hasText: "Export ledger to Tally" }).count(), 1);

  await team.goto(`${base}${APP_BASE}/organisations`);
  const add = team.locator("section", { hasText: "Add an organisation" });
  await add.locator("input[name=name]").fill("Short Lived Ltd");
  await team.getByRole("button", { name: "Add Organisation" }).click();
  await team.locator("p[role=status]").filter({ hasText: "Added Short Lived Ltd." }).waitFor();
  const shortLived = team.locator("article", { hasText: "Short Lived Ltd" });
  await shortLived.locator("summary").click();
  assert.equal(await shortLived.getByRole("button", { name: "Delete" }).count(), 0);
  await shortLived.getByRole("button", { name: "Archive Short Lived Ltd" }).click();
  await team.locator("p[role=status]").filter({ hasText: "Archived Short Lived Ltd." }).waitFor();
  const archivedOrgs = team.locator("section", { hasText: "Archived organisations" });
  assert.match(await text(archivedOrgs), /Short Lived Ltd/);
  assert.equal(await archivedOrgs.getByRole("button", { name: "Delete" }).count(), 0);
  await team.context().close();

  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/workflow`);
  await admin.locator(".wf-card", { hasText: "Export ledger to Tally" }).click();
  await admin.locator(".wf-panel").getByRole("button", { name: "Delete" }).click();
  await admin.locator(".wf-status").filter({ hasText: `Deleted ${id} for good.` }).waitFor();

  await admin.goto(`${base}${APP_BASE}/organisations`);
  await admin.locator("section", { hasText: "Archived organisations" }).getByRole("button", { name: "Delete" }).click();
  await admin.locator("p[role=status]").filter({ hasText: "Deleted Short Lived Ltd." }).waitFor();
  await admin.context().close();

  const { rows } = await db.query(
    "select action, actor_role from audit_log where action like '%deleted' or action like '%archived' or action like '%restored' order by id",
  );
  const seen = rows.map((row) => `${row.action}:${row.actor_role}`);
  for (const entry of [
    "workflow.card_archived:employee",
    "workflow.card_restored:employee",
    "org.archived:employee",
    "workflow.card_deleted:admin",
    "org.deleted:admin",
  ]) {
    assert.ok(seen.includes(entry), `${entry} missing from ${seen}`);
  }
  assert.ok(!seen.some((entry) => entry.endsWith("deleted:employee")), "an employee deleted something");
});

test("the team runs a DPDPA assessment for a client, and the client reads it once it is shared", async () => {
  const team = await signIn(ACCOUNTS.colleague);
  const nav = team.getByRole("navigation", { name: "Workspace" });
  await nav.getByRole("link", { name: "Assessments" }).click();
  await team.waitForURL(/\/assessments$/);
  await team.getByLabel("Organisation", { exact: true }).selectOption({ label: "Doon Valley Retail" });
  for (const question of [
    "Does the organisation hold data of children (under 18)?",
    "Does it have a mobile app?",
    "Does it use personal data for research or statistics?",
    "Has the government named it a Significant Data Fiduciary?",
    "Do people use a registered Consent Manager with it?",
    "Is it a government body, or does it run a government scheme?",
  ])
    await team.getByLabel(question).selectOption(question.includes("children") ? "yes" : "no");
  await team.getByRole("button", { name: "Start the Assessment" }).click();
  assert.match(await text(team.locator("p[role=status]")), /Started the assessment for Doon Valley Retail/);
  const page = team.url();
  assert.equal(await text(team.locator("[data-score]")), "No score yet");
  assert.equal(await team.locator('#area-children form [data-check="CHD-1"]').count(), 1, "children's checks are off although the scope says yes");
  assert.match(await text(team.locator("#area-sdf summary")), /Does not apply/);

  await team.locator("#area-governance summary").click();
  await team.getByLabel("Status for GOV-1").selectOption("met");
  await team.getByRole("button", { name: "Save Governance" }).click();
  assert.match(await text(team.locator("p[role=alert]")), /Say where the proof for GOV-1 is kept before marking it Met/);
  await team.getByLabel("Status for GOV-1").selectOption("met");
  await team.getByLabel("Where is the proof for GOV-1?").fill("Evidence/Governance/GOV-1-appointment-letter");
  await team.getByLabel("Status for GOV-2").selectOption("not_met");
  await team.getByLabel("Notes for GOV-2").fill("No signed policy yet.");
  await team.getByLabel("Status for GOV-3").selectOption("partly");
  await team.getByLabel("Where is the proof for GOV-3?").fill("Evidence/Governance/GOV-3-attendance");
  await team.getByLabel("Status for GOV-4").selectOption("na");
  await team.getByRole("button", { name: "Save Governance" }).click();
  await team.locator("p[role=status]", { hasText: "Saved Governance." }).waitFor();
  assert.equal(await text(team.locator("[data-score]")), "57%");
  assert.match(await text(team.locator('[data-area="governance"]')), /Governance 57% Amber 4 4 1 0/);
  assert.deepEqual(await team.locator("[data-gap]").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-gap"))), ["GOV-2", "GOV-3"]);
  assert.match(await text(team.locator('[data-gap="GOV-2"]')), /Not met Medium Days 31-60 Draft and approve/);

  await team.getByLabel("Owner for GOV-2").fill("IT Head");
  await team.getByLabel("Progress for GOV-2").selectOption("in_progress");
  await team.getByRole("button", { name: "Save the Action Plan" }).click();
  await team.locator("p[role=status]", { hasText: "Saved the action plan." }).waitFor();
  assert.equal(await team.getByLabel("Progress for GOV-2").inputValue(), "in_progress");

  const client = await signIn(ACCOUNTS.outsider);
  await client.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: "Assessments" }).click();
  await client.waitForURL(/\/assessments$/);
  assert.match(await text(client.locator("main")), /None has been shared with you yet/);
  await client.goto(page);
  assert.match(await text(client.locator("main")), /There is no assessment with that id/);

  await team.getByRole("button", { name: "Share with Doon Valley Retail" }).click();
  await team.locator("p[role=status]", { hasText: "Shared with Doon Valley Retail. Its clients can read it now." }).waitFor();

  await client.goto(`${base}${APP_BASE}/assessments`);
  await client.getByRole("link", { name: "Doon Valley Retail" }).click();
  await client.locator("[data-score]").waitFor();
  assert.equal(await text(client.locator("[data-score]")), "57%");
  assert.match(await text(client.locator('[data-gap="GOV-2"]')), /IT Head .*In progress/);
  assert.equal(await client.locator("main form").count(), 0, "the client can change the assessment");
  assert.doesNotMatch(await client.locator("main").innerText(), /Evidence\/Governance/);
  const assessmentId = page.split("/").at(-1).split("?")[0];
  await db.query("update dpdpa_assessments set organisation_id = (select id from organisations where name = 'Partner Co') where id = $1", [assessmentId]);
  await client.goto(page);
  assert.match(await text(client.locator("main")), /There is no assessment with that id/);
  await db.query("update dpdpa_assessments set organisation_id = (select id from organisations where name = 'Doon Valley Retail') where id = $1", [assessmentId]);
  await client.context().close();

  const guest = await signIn(ACCOUNTS.visitor);
  assert.equal(await guest.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: "Assessments" }).count(), 0);
  await guest.goto(`${base}${APP_BASE}/assessments`);
  assert.match(await text(guest.locator("main")), /Your role does not include this screen/);
  await guest.context().close();

  assert.equal(await team.getByRole("button", { name: "Delete this assessment" }).count(), 0, "an employee can delete an assessment");
  await team.context().close();

  const { rows } = await db.query("select action from audit_log where action like 'assessment.%' order by id");
  assert.deepEqual(
    rows.map((row) => row.action),
    ["assessment.started", "assessment.area_saved", "assessment.plan_saved", "assessment.shared"],
  );
});

function finishJob(id, scanId) {
  Object.assign(jobs.get(id), { status: "complete", scan_id: scanId, finished_at: new Date().toISOString() });
}

test("DPDPA: readiness and the scanner are two services. Guests take the first and a taste of the second, clients and the team run it in full", async () => {
  const guest = await signIn(ACCOUNTS.visitor);
  assert.equal(await guest.locator(`nav a[href="${APP_BASE}/readiness"]`).count(), 1);
  assert.equal(await guest.locator(`nav a[href="${APP_BASE}/dpdpa"]`).count(), 1, "a guest has no free scans");
  await guest.goto(`${base}${APP_BASE}/readiness`);
  assert.match(await text(guest.locator("main")), /Tell us about your organisation/);
  assert.doesNotMatch(await text(guest.locator("main")), /What a guest gets|full report is for clients|authorised to assess/);
  await guest.getByLabel("Do you serve children (under 18)?").selectOption("Yes");
  assert.match(await text(guest.getByRole("list", { name: "Steps" })), /Children's data/);
  await guest.getByLabel("Do you serve children (under 18)?").selectOption("No");
  assert.doesNotMatch(await text(guest.getByRole("list", { name: "Steps" })), /Children's data/);
  const questions = await takeReadiness(guest, {
    website: "other.example",
    organisation: "Elsewhere Ltd",
    sector: "Retail / E-commerce",
    size: "M",
    kids: "no",
    answer: (key) => (key.startsWith("purpose.") ? "partly" : key.startsWith("governance.") ? "no" : "yes"),
  });
  assert.equal(questions, 19);
  await guest.waitForURL(/\/readiness\?check=answers-/);
  const checkId = new URL(guest.url()).searchParams.get("check");
  const preview = await text(guest.locator("main"));
  assert.match(preview, /Preview: 1 of 9 areas need work/);
  assert.match(await text(guest.locator('[data-area="governance"]')), /Needs work/);
  assert.match(await text(guest.locator('[data-area="purpose"]')), /Mostly in place/);
  assert.match(await text(guest.locator('[data-area="consent"]')), /In place/);
  assert.match(await text(guest.locator('[data-area="notice"]')), /In place/);
  assert.equal(await guest.locator('[data-area="children"]').count(), 0);
  assert.doesNotMatch(preview, /scan|Checking|full report|Google Analytics/i);
  assert.equal(await guest.locator("[data-score], [data-fix], [data-audit]").count(), 0, "a guest sees more than the areas");
  assert.equal(await guest.locator("[aria-labelledby=full-access] [data-locked]").count(), 1);
  assert.equal(await guest.getByRole("button", { name: "Connect" }).count(), 0, "a guest has Connect and Get Full Access both");
  assert.equal(await guest.getByRole("button", { name: "Get Full Access" }).count(), 1);
  await guest.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(guest.locator("[aria-labelledby=readiness-preview]")), /other\.example .*Preview/);
  assert.match(await text(guest.locator("[aria-labelledby=requests-preview]")), /DPDPA readiness: other\.example/);
  await guest.goto(`${base}${APP_BASE}/dpdpa`);
  assert.match(await text(guest.locator("main")), /Free scans\. .*3 of 3 left/);
  assert.equal(await guest.locator("[data-run]").count(), 0, "a readiness check is listed among the free scans");
  await guest.goto(`${base}${APP_BASE}/dpdpa/scans/scan-other`);
  assert.match(await text(guest.locator("main")), /There is no report with that id/);
  assert.equal((await guest.request.get(`${base}/api/dpdpa/scans/scan-other/report`)).status(), 403);
  assert.equal((await guest.request.get(`${base}/api/dpdpa/scans/scan-other/pdf`)).status(), 403);

  await db.query("insert into organisations (id, name, plan) values ('visitor-co', 'Visitor Co', 'full') on conflict (id) do nothing");
  await db.query("update iam_users set organisation_id = 'visitor-co' where email = $1", [ACCOUNTS.visitor.email]);
  await guest.goto(`${base}${APP_BASE}/readiness?${new URLSearchParams({ check: checkId })}`);
  assert.match(await text(guest.locator("[data-score]")), /^85 \/ 100$/);
  assert.equal(await guest.locator("[data-fix]").count(), 2, "one line of advice for each area that is not in place");
  assert.match(await text(guest.locator('[data-area="governance"] [data-fix]')), /Name an owner, publish the grievance contact, start staff training/);
  assert.equal(await guest.locator("[data-audit]").count(), 0, "a client sees the team's audit");
  assert.equal(await guest.locator("[aria-labelledby=full-access]").count(), 0);
  assert.equal(await guest.locator("[aria-labelledby=connect] [data-help]").count(), 0);
  await guest.getByRole("button", { name: "Connect" }).click();
  await guest.waitForURL(/saved=/);
  assert.match(await text(guest.locator("[aria-labelledby=connect] [data-help]")), /Q-\d+ New/);
  assert.equal(await guest.getByRole("button", { name: "Connect" }).count(), 0, "the button stayed after the request");
  await guest.context().close();

  const { rows: forms } = await db.query("select topic, email, organisation, data, link, requested_at from queries where source = 'readiness' and link like 'check:%'");
  assert.equal(forms.length, 1);
  assert.equal(forms[0].topic, "DPDPA readiness: other.example");
  assert.equal(forms[0].link, `check:${checkId}`);
  assert.ok(forms[0].requested_at, "Connect was not marked");
  assert.match(forms[0].data.preview, /1 of 9 areas need work/);
  assert.equal(forms[0].data.areas.Governance, "Needs work");
  assert.equal(forms[0].data.areas.Consent, "In place");
  assert.equal(forms[0].email, ACCOUNTS.visitor.email);
  assert.equal(forms[0].organisation, "Elsewhere Ltd");
  assert.equal(forms[0].data.sector, "Retail / E-commerce");
  assert.equal(Object.keys(forms[0].data.answers).length, 19);
  assert.equal(forms[0].data.answers["Governance: Management gets regular privacy reports and staff are trained"], "No");

  const team = await signIn(ACCOUNTS.colleague);
  await team.goto(`${base}${APP_BASE}/dpdpa`);
  assert.equal(await team.locator("[data-run]").count(), 0, "a readiness check is listed among the scans");
  assert.doesNotMatch(await text(team.locator("main")), /Guest previews|Who sees what/);
  await team.getByRole("link", { name: "New Scan" }).click();
  await team.fill("input[name=url]", "other.example");
  await team.locator("input[name=children][value=no]").check({ force: true });
  await team.check("input[name=attest]");
  await team.getByRole("button", { name: "Start Scan" }).click();
  await team.waitForURL(/\/dpdpa\/jobs\/job-1/);
  finishJob("job-1", "scan-other");
  await team.goto(`${base}${APP_BASE}/dpdpa`);
  assert.match(await text(team.locator('[data-run="job-1"]')), /other\.example .*rahul@pinebrooktechnologies\.com Employee/);
  assert.equal(await team.locator("a[data-scan]").count(), 3);
  await team.getByRole("link", { name: "New Scan" }).click();
  await team.fill("input[name=url]", "www.doonretail.example");
  await team.locator("select[name=organisation]").selectOption({ label: "Doon Valley Retail" });
  await team.locator("input[name=children][value=unsure]").check({ force: true });
  await team.check("input[name=attest]");
  await team.getByRole("button", { name: "Start Scan" }).click();
  await team.waitForURL(/\/dpdpa\/jobs\/job-2/);
  assert.match(await text(team.locator("main")), /Visit 1, ignoring the cookie banner Working/);
  finishJob("job-2", "scan-doon");
  await team.reload();
  await team.waitForURL(/\/dpdpa\/scans\/scan-doon/);

  const full = await text(team.locator("main"));
  assert.match(full, /Partially Compliant 55\/100/);
  assert.match(await text(team.locator('[data-tile="Action required"]')), /^1 Action required/);
  assert.match(await text(team.locator('[data-tile="Needs your confirmation"]')), /^2 Needs your confirmation/);
  assert.match(await text(team.locator('[data-tile="Met"]')), /^1 Met/);
  assert.match(await text(team.locator('[data-tile="Days left"]')), /Until the DPDP Rules obligations checked here apply, on 13 May 2027/);
  assert.equal(await team.locator(".rp-ring path.rp-seg").count(), 5, "one ring segment per requirement");
  assert.match(full, /The score comes from the 2 checks with a clear result \(gap or ready\)\. The 2 we couldn't settle are left out/);
  assert.match(full, /Domain-by-domain Scorecard/);
  assert.match(await text(team.locator('[data-domain="consent_trackers"]')), /Consent & Cookies 1 gap 2 to check .*40/);
  assert.match(await text(team.locator('[data-domain="informational"]')), /Website Security 1 for information Reported only/);
  assert.match(await text(team.locator('[data-control-row="C-02"]')), /Not evident on website/);
  assert.match(await text(team.locator('[data-control-row="C-03"]')), /Needs your confirmation/);
  assert.match(await text(team.locator('[data-found="banner"]')), /Cookie banner Not seen No consent banner appeared on any visit\./);
  assert.match(await text(team.locator('[data-found="notice"]')), /Privacy notice Found/);
  assert.match(await text(team.locator('[data-found="s1"]')), /Trackers before any choice 1 vendor/);
  assert.match(await text(team.locator('[data-found="s2"]')), /There was no banner to accept, so this is a second visit\./);
  assert.match(await text(team.locator("#plan-gaps")), /Action required \(1\)/);
  assert.match(await text(team.locator('article[data-control="C-01"]')), /C-01 High priority Consent & Cookies What we found Google Analytics fired .* What to do Load analytics only after the visitor accepts\. Why it matters Consent must come first\. The law s\.6\(1\)/);
  assert.match(await text(team.locator('article[data-control="C-02"]')), /Why we couldn't tell .* If it's missing/);
  assert.match(await text(team.locator('article[data-control="C-03"]')), /Why it wasn't assessed .* Check by hand Ask the owner\./);
  assert.match(await text(team.locator("#plan-met")), /Met \(1\)/);
  assert.match(full, /Declared: doesn't collect children's data/);
  assert.match(full, /Trackers seen|Trackers, third parties and screenshots/);
  assert.equal(await team.getByRole("button", { name: "Print Results" }).count(), 0);
  assert.equal(await team.getByRole("button", { name: "Download gap report" }).count(), 1);
  assert.equal(await team.getByRole("button", { name: "Download full report" }).count(), 1);
  assert.equal(await team.getByRole("link", { name: "Download JSON" }).count(), 1);
  const json = await team.request.get(`${base}/api/dpdpa/scans/scan-doon/report`);
  assert.equal(json.status(), 200);
  assert.match(json.headers()["content-disposition"], /attachment; filename="dpdpa-www\.doonretail\.example-2026-11-10\.json"/);
  assert.equal((await json.json()).report.overall_score, 55);

  await team.emulateMedia({ media: "print" });
  assert.equal(await team.getByRole("button", { name: "Download gap report" }).isVisible(), false);
  assert.equal(await team.locator(".rp-summary").isVisible(), true);
  assert.equal(await team.locator("#plan-gaps").isVisible(), true);
  assert.equal(await team.locator("#detail").isVisible(), false, "screen-only detail was printed");
  assert.equal(await team.locator(".rp-more").first().isVisible(), false, "evidence was printed");
  await team.emulateMedia({ media: "screen" });

  assert.match(await text(team.locator(".rp-deltas")), /Score 40 → 55 — \+15 Action required 2 → 1 — −1 Met 0 → 1 — \+1/);
  assert.match(await text(team.locator('[data-changed="N-01"]')), /Privacy notice is published/);
  assert.match(await text(team.locator("[data-compare-score]")), /Compared with the scan from 1 Oct 2026/);
  assert.equal(await team.locator(".rp-history li").count(), 2);
  const c01 = team.locator('article[data-control="C-01"]');
  await c01.locator(".rp-more > summary").click();
  assert.equal(await c01.locator('img[alt^="Screenshot"]').count(), 1, "evidence screenshots are not shown inline");
  await c01.locator(".dp-law summary").first().click();
  assert.match(await text(c01), /DPDP Act s\.6\(1\) Text of DPDP Act s\.6\(1\): consent must be free/);
  const pdf = await team.request.get(`${base}/api/dpdpa/scans/scan-doon/pdf`);
  assert.equal(pdf.status(), 200);
  assert.equal(pdf.headers()["content-type"], "application/pdf");
  assert.match(pdf.headers()["content-disposition"], /filename="DPDPA-Compliance-Gap-Assessment-Report-[^"]+\.pdf"/);
  assert.match((await pdf.body()).toString(), /^%PDF/);
  assert.equal((await team.request.get(`${base}/api/dpdpa/scans/nothing/pdf`)).status(), 404);
  await team.goto(`${base}${APP_BASE}/dpdpa/law`);
  assert.match(await text(team.locator('[data-control="C-01"]')), /No non-essential trackers before consent/);
  await team.locator('[data-control="C-01"] .dp-law summary').first().click();
  assert.match(await text(team.locator('[data-control="C-01"]')), /Text of DPDP Act s\.6\(1\)/);

  await team.goto(`${base}${APP_BASE}/queries?q=other.example`);
  const asked = team.locator("[data-query]", { hasText: "DPDPA readiness: other.example" });
  assert.match(await text(asked), /Help requested .*New/);
  assert.doesNotMatch(await text(asked), /Open the check/);
  await asked.locator("summary").click();
  assert.match(await text(asked), /Preview 1 of 9 areas need work .*Governance Needs work/);
  await asked.locator("textarea[name=reply]").fill("We will call you tomorrow about Governance.");
  await asked.locator("select[name=status]").selectOption("progress");
  await asked.getByRole("button", { name: "Save" }).click();
  assert.match(await text(team.locator("p[role=status]")), /Saved Q-\d+/);
  await team.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(team.locator("[aria-labelledby=open-queries]")), /DPDPA readiness: other\.example .*Help requested/);
  assert.match(await text(team.locator("[aria-labelledby=recent-scans]")), /other\.example/);
  await team.context().close();

  const answered = await signIn(ACCOUNTS.visitor);
  await answered.goto(`${base}${APP_BASE}/readiness?${new URLSearchParams({ check: checkId })}`);
  assert.match(await text(answered.locator("[aria-labelledby=connect] [data-help]")), /In progress .*PineBrook replied on .* We will call you tomorrow about Governance\./);
  await answered.goto(`${base}${APP_BASE}/services`);
  assert.match(await text(answered.locator("#requests")), /DPDPA readiness: other\.example .*In progress .*Open the check/);
  await answered.context().close();
  await db.query("update iam_users set organisation_id = null where email = $1", [ACCOUNTS.visitor.email]);

  const client = await signIn(ACCOUNTS.outsider);
  assert.equal(await client.locator(`nav a[href="${APP_BASE}/readiness"]`).count(), 1);
  assert.equal(await client.locator(`nav a[href="${APP_BASE}/dpdpa"]`).count(), 1);
  await client.goto(`${base}${APP_BASE}/dpdpa`);
  assert.match(await text(client.locator("main")), /Doon Valley Retail/);
  assert.doesNotMatch(await text(client.locator("main")), /How scans work|What the report covers/);
  assert.match(await text(client.locator('[data-run="job-2"]')), /www\.doonretail\.example .*PineBrook team .*1 action required/);
  assert.equal(await client.locator("[data-run]").count(), 1, "a client sees someone else's scan");
  await client.goto(`${base}${APP_BASE}/dpdpa/new`);
  assert.equal(await client.locator("select[name=organisation]").count(), 0, "a client can pick another organisation");
  await client.fill("input[name=url]", "shop.doonretail.example");
  await client.locator("input[name=children][value=no]").check({ force: true });
  await client.check("input[name=attest]");
  await client.getByRole("button", { name: "Start Scan" }).click();
  await client.waitForURL(/\/dpdpa\/jobs\/job-3/);
  await client.goto(`${base}${APP_BASE}/dpdpa`);
  assert.match(await text(client.locator('[data-run="job-3"]')), /shop\.doonretail\.example .*ananya@doonretail\.example .*Running/);
  await client.goto(`${base}${APP_BASE}/dpdpa/scans/scan-doon`);
  assert.match(await text(client.locator('article[data-control="C-01"]')), /What to do Load analytics only after the visitor accepts\./);
  assert.equal(await client.getByRole("link", { name: "Download JSON" }).count(), 0, "a client is offered the JSON download");
  assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-doon/report`)).status(), 403, "a client downloaded the JSON");
  assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-doon/pdf`)).status(), 200);
  assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-doon/pdf?report=gap`)).status(), 200);
  assert.equal(await client.getByRole("button", { name: "Download gap report" }).count(), 1);
  assert.equal(await client.locator("[data-compare-score]").count(), 0);
  await client.getByRole("button", { name: "Connect with expert" }).click();
  await client.waitForURL(/saved=/);
  assert.match(await text(client.locator("[aria-labelledby=help-scan] [data-help]")), /Q-\d+ New/);
  await client.goto(`${base}${APP_BASE}/dpdpa/law`);
  assert.match(await text(client.locator('[data-control="N-01"]')), /Privacy notice is published/);
  await client.goto(`${base}${APP_BASE}/dpdpa/scans/scan-doon`);
  const shot = await client.request.get(`${base}/api/dpdpa/scans/scan-doon/evidence?path=S1/screenshot.png`);
  assert.equal(shot.status(), 200);
  assert.equal(shot.headers()["content-type"], "image/png");
  await client.goto(`${base}${APP_BASE}/dpdpa/scans/scan-other`);
  assert.match(await text(client.locator("main")), /There is no report with that id/);
  assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-other/report`)).status(), 403);
  assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-other/pdf`)).status(), 403);
  assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-other/evidence?path=S1/screenshot.png`)).status(), 403);
  await client.goto(`${base}${APP_BASE}/dpdpa/jobs/job-1`);
  assert.match(await text(client.locator("main")), /That scan is not known/);
  await client.context().close();

  const reviewer = await signIn(ACCOUNTS.colleague);
  await reviewer.goto(`${base}${APP_BASE}/dpdpa/scans/scan-doon`);
  assert.match(await text(reviewer.locator("[aria-labelledby=help-scan]")), /Help requested by Ananya .*Answer it in Queries/);
  await reviewer.context().close();
  const { rows: reportHelp } = await db.query("select source, topic, data, requested_at from queries where link = 'scan:scan-doon'");
  assert.equal(reportHelp.length, 1);
  assert.equal(reportHelp[0].source, "report");
  assert.ok(reportHelp[0].requested_at);
  assert.deepEqual(reportHelp[0].data.actionRequired, ["No non-essential trackers before consent (C-01)"]);
  assert.equal(reportHelp[0].data.score, 55);

  for (const account of [ACCOUNTS.colleague, ACCOUNTS.outsider]) {
    assert.ok(dpdpCalls.some((call) => call.sub === account.email), `no scanner call for ${account.email}`);
  }
  assert.ok(!dpdpCalls.some((call) => call.sub === ACCOUNTS.visitor.email), "the readiness check called the scanner");
  const { rows } = await db.query("select action, actor_role from audit_log where action like 'dpdpa.%' or action like 'readiness.%' or action like 'queries.help%' or (action = 'access.denied' and target like '%dpdpa%')");
  const seen = rows.map((row) => `${row.action}:${row.actor_role}`);
  for (const entry of [
    "readiness.check_started:guest",
    "queries.help_requested:client",
    "dpdpa.scan_started:employee",
    "dpdpa.scan_started:client",
    "dpdpa.report_downloaded:employee",
    "dpdpa.report_downloaded:client",
    "dpdpa.report_viewed:client",
    "access.denied:client",
    "access.denied:guest",
  ]) {
    assert.ok(seen.includes(entry), `${entry} missing from ${seen}`);
  }
  const runs = await db.query("select job_id, kind, organisation_name, started_role from dpdpa_runs order by created_at");
  assert.deepEqual(
    runs.rows.map((row) => `${row.job_id.replace(/^answers-.*/, "answers")} ${row.kind} ${row.organisation_name} ${row.started_role}`),
    ["answers preview Elsewhere Ltd guest", "job-1 scan null employee", "job-2 scan Doon Valley Retail employee", "job-3 scan Doon Valley Retail client"],
  );
});

test("a guest runs three free scans with the gap report, asks for full access and becomes a client", async () => {
  SCANS["scan-guest"] = scanReport("scan-guest", "visitor-shop.example", 62);
  const guest = await signIn(ACCOUNTS.visitor);
  const scan = async (site) => {
    await guest.goto(`${base}${APP_BASE}/dpdpa/new`);
    await guest.fill("input[name=url]", site);
    await guest.locator("input[name=children][value=no]").check({ force: true });
    await guest.check("input[name=attest]");
    await guest.getByRole("button", { name: "Start Scan" }).click();
    await guest.waitForURL(/\/dpdpa\/jobs\/job-\d+/);
    return new URL(guest.url()).pathname.split("/").pop();
  };
  await guest.goto(`${base}${APP_BASE}/dpdpa/new`);
  assert.match(await text(guest.locator("main")), /3 of 3 free scans left/);
  assert.equal(await guest.locator("input[name=organisation], select[name=organisation]").count(), 0, "a guest can pick an organisation");

  const first = await scan("visitor-shop.example");
  const bar = guest.locator("[role=progressbar]");
  await bar.waitFor();
  await guest.waitForFunction(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow")) >= 10);
  const filled = Number(await bar.getAttribute("aria-valuenow"));
  assert.ok(filled >= 10 && filled <= 19, `the bar says ${filled} percent with one visit under way`);
  assert.match(await text(guest.locator(".scanbar")), /^\d+% Scanning/);
  finishJob(first, "scan-guest");
  await guest.reload();
  await guest.waitForURL(/\/dpdpa\/scans\/scan-guest/);
  const partial = await text(guest.locator("main"));
  assert.match(partial, /visitor-shop\.example .*Gap report/);
  assert.match(await text(guest.locator("[data-guest-report]")), /62 \/ 100 .*Partially Compliant/);
  assert.equal(await guest.locator("[data-gap]").count(), 0, "the guest report shows more than the scorecard");
  assert.equal(await guest.locator("[data-locked], [data-area]").count(), 0);
  for (const gone of ["[data-control-row]", "article[data-control]", "#plan-gaps", "[data-found]", "[data-tile]"]) {
    assert.equal(await guest.locator(gone).count(), 0, `the gap report shows ${gone}`);
  }
  assert.doesNotMatch(partial, /C-01|Google Analytics|Download JSON|Connect with expert|Get Full Access|Connect with Us|Fix these first|Scan Again|Load analytics only after/);
  assert.deepEqual(
    await guest.locator(".page-actions").first().locator("a, button").allTextContents().then((labels) => labels.map((label) => label.trim())),
    ["Download gap report", "Explore Packs"],
    "a guest sees other calls to action than the gap report and the packs",
  );
  for (const path of ["report", "pdf", "evidence?path=S1/screenshot.png"]) {
    assert.equal((await guest.request.get(`${base}/api/dpdpa/scans/scan-guest/${path}`)).status(), 403, `a guest downloaded ${path}`);
  }
  assert.equal((await guest.request.get(`${base}/api/dpdpa/scans/scan-guest/pdf?report=gap`)).status(), 200, "a guest cannot download the gap report");
  assert.equal((await guest.request.get(`${base}/api/dpdpa/scans/scan-doon/pdf?report=gap`)).status(), 403, "a guest downloaded another person's gap report");
  assert.equal(await guest.getByRole("link", { name: "Access Full Report" }).getAttribute("href"), appPath("/services?request=dpdpa-compliance&site=visitor-shop.example#request"));
  await guest.getByRole("link", { name: "Access Full Report" }).click();
  await guest.waitForURL((url) => url.pathname === appPath("/services"));
  assert.equal(await guest.locator("textarea[name=message]").inputValue(), "I would like access to the full DPDPA report for visitor-shop.example.");
  await guest.goBack();
  await guest.getByRole("link", { name: "Explore Packs" }).click();
  await guest.waitForURL((url) => url.pathname === appPath("/packs"));
  assert.equal((await db.query("select count(*)::int as n from queries where source = 'report' and submitted_by = $1", [ACCOUNTS.visitor.email])).rows[0].n, 0);
  await guest.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(guest.locator("[aria-labelledby=free-scans]")), /Free scans 2 left visitor-shop\.example .*62 \/ 100/);

  await scan("second.example");
  await scan("third.example");
  await guest.goto(`${base}${APP_BASE}/dpdpa/new`);
  assert.match(await text(guest.locator("main")), /You have used your 3 free scans/);
  assert.equal(await guest.getByRole("button", { name: "Start Scan" }).isDisabled(), true);
  const refused = await guest.request.post(`${base}${APP_BASE}/dpdpa/new`, { form: {} }).catch(() => null);
  assert.ok(!refused || refused.status() !== 500);
  const { rows: used } = await db.query("select count(*)::int as n from dpdpa_runs where kind = 'scan' and started_by = $1", [ACCOUNTS.visitor.email]);
  assert.equal(used[0].n, 3);

  await guest.goto(`${base}${APP_BASE}/dpdpa`);
  await guest.getByRole("button", { name: "Get Full Access" }).click();
  await guest.waitForURL(/saved=/);
  assert.match(await text(guest.locator("[aria-labelledby=full-access] [data-help]")), /Q-\d+ New/);
  assert.equal(await guest.getByRole("button", { name: "Get Full Access" }).count(), 0, "the button stayed after the request");
  const { rows: asks } = await db.query("select source, submitted_by, submitted_role, requested_at, data from queries where source = 'access'");
  assert.equal(asks.length, 1);
  assert.deepEqual([asks[0].submitted_by, asks[0].submitted_role], [ACCOUNTS.visitor.email, "guest"]);
  assert.ok(asks[0].requested_at);
  assert.equal(asks[0].data.scansUsed, 3);
  assert.equal((await db.query("select role from iam_users where email = $1", [ACCOUNTS.visitor.email])).rows[0].role, "customer");

  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/members`);
  const row = admin.locator(`tr[data-email="${ACCOUNTS.visitor.email}"]`);
  assert.match(await text(row.locator("[data-plan]")), /Customer · Free/i);
  await row.locator("select[name=organisation]").selectOption({ label: "Visitor Co" });
  await row.getByRole("button", { name: "Save" }).click();
  assert.match(await text(admin.locator("p[role=status]")), /is now customer/);
  assert.match(await text(admin.locator(`tr[data-email="${ACCOUNTS.visitor.email}"] [data-plan]`)), /Customer · Full/i);
  await admin.context().close();
  await guest.goto(`${base}${APP_BASE}/dpdpa/scans/scan-guest`);
  assert.match(await text(guest.locator("main")), /Domain-by-domain Scorecard/);
  assert.equal(await guest.locator('article[data-control="C-01"]').count(), 1, "a client does not see the findings");
  assert.equal((await guest.request.get(`${base}/api/dpdpa/scans/scan-guest/pdf`)).status(), 200);

  for (let n = 0; n < 8; n++) await scan(`more-${n}.example`);
  await guest.goto(`${base}${APP_BASE}/dpdpa/new`);
  assert.doesNotMatch(await text(guest.locator("main")), /scans left|daily limit|free scans/);
  assert.equal(await guest.getByRole("button", { name: "Start Scan" }).isDisabled(), false);
  const { rows: all } = await db.query("select count(*)::int as n from dpdpa_runs where kind = 'scan' and started_by = $1", [ACCOUNTS.visitor.email]);
  assert.equal(all[0].n, 11);
  await guest.context().close();
});

test("the hero preview scan button opens the workspace scan page for a signed-in visitor", async () => {
  const page = await signIn(ACCOUNTS.partner);
  await page.goto(`${base}/`);
  const link = page.getByRole("link", { name: "Check your DPDPA compliance score" });
  await link.waitFor();
  assert.equal(await link.getAttribute("href"), appPath("/dpdpa/new"));
  assert.equal(await page.getByRole("button", { name: "Check your DPDPA compliance score" }).count(), 0);
  await page.context().close();
});

test("a signed-out visitor scans from the landing hero, and the scan becomes theirs at sign-in", async () => {
  SCANS["scan-hero"] = scanReport("scan-hero", "hero-shop.example", 48);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${base}/`);
  await page.getByRole("button", { name: "Check your DPDPA compliance score" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[name=url]").fill("hero-shop.example");
  await dialog.locator("input[name=attest]").check({ force: true });
  await dialog.getByRole("button", { name: "Start scan" }).click();
  await dialog.getByRole("link", { name: "View report" }).waitFor();
  assert.match(await text(dialog), /Your scan/);
  const cookies = await context.cookies();
  assert.equal(cookies.find((cookie) => cookie.name === "pb_scan")?.httpOnly, true, "the visitor cookie is readable by scripts");
  const { rows: held } = await db.query("select job_id, started_by, started_role from dpdpa_runs where url like '%hero-shop.example%'");
  assert.equal(held.length, 1);
  assert.match(held[0].started_by, /^anon:[0-9a-f]{64}$/);
  const jobId = held[0].job_id;

  const stranger = await browser.newContext();
  assert.equal((await stranger.request.get(`${base}/api/public/scan/${jobId}`)).status(), 404, "another browser followed the scan");
  assert.equal((await stranger.request.post(`${base}/api/public/scan`, { multipart: { url: "x.example", attest: "on" } })).status(), 403, "a post from nowhere was accepted");
  await stranger.close();

  const followed = await page.request.get(`${base}/api/public/scan/${jobId}`);
  assert.equal(followed.status(), 200);
  assert.equal((await followed.json()).status, "running");

  await dialog.getByRole("link", { name: "View report" }).click();
  await page.waitForURL(/\/id\/signin/);
  finishJob(jobId, "scan-hero");
  await codeLogin(page, ACCOUNTS.hero);
  await page.waitForURL(/\/dpdpa\/(scans\/scan-hero|jobs)/);
  await page.waitForURL(/\/dpdpa\/scans\/scan-hero/);
  assert.match(await text(page.locator("[data-guest-report]")), /48 \/ 100/);
  const { rows: mine } = await db.query("select started_by, started_role from dpdpa_runs where job_id = $1", [jobId]);
  assert.deepEqual([mine[0].started_by, mine[0].started_role], [ACCOUNTS.hero.email, "guest"]);
  assert.equal((await page.request.get(`${base}/api/public/scan/${jobId}`)).status(), 404, "the public status endpoint still serves a claimed scan");
  await context.close();
});

test("readiness has no limit, and the team sees the full audit", async () => {
  const team = await signIn(ACCOUNTS.colleague);
  const check = async (site) => {
    await team.goto(`${base}${APP_BASE}/readiness?new=1`);
    await takeReadiness(team, { website: site, sector: "BFSI", size: "L", kids: "no", answer: (key) => (key === "security.0" ? "partly" : "yes") });
    await team.waitForURL(/\/readiness\?check=answers-/);
  };
  await team.goto(`${base}${APP_BASE}/readiness?new=1`);
  await team.getByLabel("Website address").fill("progress.example");
  await team.getByRole("button", { name: "Start the Assessment" }).click();
  assert.equal(await team.locator("[role=progressbar]").getAttribute("aria-valuenow"), "0");
  assert.equal(await team.getByRole("button", { name: "Next" }).isDisabled(), true);
  for (const q of [0, 1]) await team.locator("fieldset").nth(q).getByRole("button", { name: "Yes", exact: true }).click();
  await team.getByRole("button", { name: "Next" }).click();
  await team.waitForFunction(() => document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") === "1");
  for (const site of ["one.example", "two.example", "three.example", "four.example", "five.example"]) await check(site);
  assert.equal(await team.getByRole("button", { name: "See My Result" }).count(), 0);
  assert.equal(await team.locator(`a[href^="${APP_BASE}/readiness?check="]`).count(), 5, "not every check is listed");
  assert.equal(await team.locator("[data-preview]").getAttribute("data-level"), "audit");
  assert.match(await text(team.locator("[data-score]")), /^\d+ \/ 100$/);
  const detail = team.locator('[data-audit="security"]');
  assert.match(await text(detail.locator("summary")), /5 of 6 points · 16% of the score/);
  await detail.locator("summary").click();
  assert.match(await text(detail), /Personal data is encrypted in transit and at rest Partly/);
  assert.equal(await team.getByRole("button", { name: /Connect|Get Full Access/ }).count(), 0);
  await team.context().close();
});

test("only a super sees Settings, and turns modules on and off there", async () => {
  const admin = await signIn(ACCOUNTS.staff);
  assert.equal(await admin.locator(`nav a[href="${APP_BASE}/settings"]`).count(), 0);
  const refused = await admin.goto(`${base}${APP_BASE}/settings`);
  assert.equal(refused.status(), 404);
  const asked = { title: await admin.title(), page: await text(admin.locator("body")) };
  const unknown = await admin.goto(`${base}${APP_BASE}/no-such-page`);
  assert.equal(unknown.status(), 404);
  assert.deepEqual({ title: await admin.title(), page: await text(admin.locator("body")) }, asked, `${appPath("/settings")} is told apart from an unknown address`);
  assert.match(asked.page, /Page Not Found/);
  assert.doesNotMatch(`${asked.title} ${asked.page}`, /Modules|Settings|super/i);
  await admin.context().close();
  const { rows: seen } = await db.query("select detail from audit_log where action = 'access.denied' and target = $2 and actor_email = $1", [ACCOUNTS.staff.email, appPath("/settings")]);
  assert.ok(seen.length >= 1, "the refusal was not logged");

  const switcher = await signIn(ACCOUNTS.switcher);
  await switcher.getByRole("navigation", { name: "Workspace" }).getByRole("group", { name: "Switch role" }).getByRole("button", { name: "Admin" }).click();
  await switcher.locator(`nav a[href="${APP_BASE}/members"]`).waitFor();
  assert.equal(await switcher.locator(`nav a[href="${APP_BASE}/settings"]`).count(), 0);
  assert.equal((await switcher.goto(`${base}${APP_BASE}/settings`)).status(), 404);
  await switcher.getByRole("navigation", { name: "Workspace" }).getByRole("group", { name: "Switch role" }).getByRole("button", { name: "Employee" }).click();
  await switcher.locator(`nav a[href="${APP_BASE}/members"]`).waitFor({ state: "detached" });
  await switcher.context().close();

  const owner = await signIn(ACCOUNTS.owner);
  const nav = owner.locator("nav[aria-label=Workspace]");
  assert.match(await text(nav), /super PineBrook Technologies/i);
  assert.equal(await nav.getByRole("group", { name: "Switch role" }).count(), 0);
  for (const href of [appPath("/members"), appPath("/audit"), appPath("/workflow"), appPath("/queries"), appPath("/dpdpa")]) assert.equal(await nav.locator(`a[href="${href}"]`).count(), 1, `a super lost ${href}`);
  await nav.locator(`a[href="${APP_BASE}/settings"]`).click();
  await owner.waitForURL(/\/settings/);
  await owner.locator('[data-module="organisations"] input[name="organisations.enabled"]').uncheck({ force: true });
  assert.equal(await owner.locator('[data-module="readiness"] input').count(), 0);
  await owner.getByRole("button", { name: "Save Modules" }).click();
  assert.match(await text(owner.locator("p[role=status]")), /Saved\. Organisations changed/);
  await nav.locator(`a[href="${APP_BASE}/organisations"]`).waitFor({ state: "detached" });

  const colleague = await signIn(ACCOUNTS.colleague);
  assert.equal(await colleague.locator(`nav a[href="${APP_BASE}/organisations"]`).count(), 0);
  assert.equal(await colleague.locator(`nav a[href="${APP_BASE}/dpdpa"]`).count(), 1, "the team lost the scanner");
  await colleague.goto(`${base}${APP_BASE}/organisations`);
  assert.match(await text(colleague.locator("main")), /turned off for your role/);
  await colleague.context().close();

  await db.query("insert into app_modules (id, enabled, roles) values ('readiness', false, '{}') on conflict (id) do update set enabled = false, roles = '{}'");
  const guest = await signIn(ACCOUNTS.visitor);
  assert.equal(await guest.locator(`nav a[href="${APP_BASE}/readiness"]`).count(), 1);
  await guest.goto(`${base}${APP_BASE}/readiness`);
  assert.match(await text(guest.locator("main")), /DPDPA readiness/);
  await db.query("delete from app_modules where id = 'readiness'");
  await guest.context().close();
  const client = await signIn(ACCOUNTS.outsider);
  assert.equal(await client.locator(`nav a[href="${APP_BASE}/readiness"]`).count(), 1);
  assert.equal(await client.locator(`nav a[href="${APP_BASE}/dpdpa"]`).count(), 1);
  await client.context().close();

  const { rows } = await db.query("select target, detail from audit_log where action = 'settings.module_changed' order by id");
  assert.deepEqual(
    rows.map((row) => `${row.target}: ${row.detail.from} to ${row.detail.to}`),
    ["Organisations: Employee, Admin to Off"],
  );

  await owner.goto(`${base}${APP_BASE}/settings`);
  await owner.locator('[data-module="organisations"] input[name="organisations.enabled"]').check({ force: true });
  await owner.getByRole("button", { name: "Save Modules" }).click();
  await owner.locator("p[role=status]", { hasText: "Saved." }).waitFor();

  const { rows: superRows } = await db.query("select role from iam_users where email = $1", [ACCOUNTS.owner.email]);
  assert.equal(superRows[0].role, "admin");

  const { rows: checks } = await db.query("select pg_get_constraintdef(oid) as def from pg_constraint where conrelid = 'iam_users'::regclass and contype = 'c'");
  assert.equal(checks.length, 1);
  for (const role of ["customer", "guest", "client", "employee", "admin", "super"]) assert.match(checks[0].def, new RegExp(`'${role}'`));
  assert.equal((await db.query("select role from iam_users where email = $1", [ACCOUNTS.legacy.email])).rows[0].role, "admin");
  assert.deepEqual(
    (await db.query("select u.role, u.organisation_id, o.plan from iam_users u join organisations o on o.id = u.organisation_id where u.email = 'buyer@legacy.example'")).rows[0],
    { role: "customer", organisation_id: "legacy-co", plan: "full" },
    "a client from before the merge lost their organisation or full access",
  );
  const staff = await signIn(ACCOUNTS.staff);
  await staff.goto(`${base}${APP_BASE}/members`);
  const ownerRow = staff.locator(`tr[data-email="${ACCOUNTS.owner.email}"]`);
  assert.match(await text(ownerRow), /Super · SUPER_EMAILS/);
  assert.equal(await ownerRow.locator("select, button").count(), 0);

  const add = staff.locator("section", { hasText: "Add someone before they sign in" }).locator("form");
  assert.deepEqual(await add.locator("select[name=role] option").allInnerTexts(), ["Customer", "Employee", "Admin"]);
  await add.locator("input[name=email]").fill(ACCOUNTS.deputy.email);
  await add.locator("select[name=role]").evaluate((select) => {
    select.add(new Option("Super", "super"));
    select.value = "super";
  });
  await add.getByRole("button", { name: "Add Person" }).click();
  await staff.locator("p[role=alert]", { hasText: "Only a super can make someone super" }).waitFor();
  assert.equal((await db.query("select 1 from iam_users where email = $1", [ACCOUNTS.deputy.email])).rowCount, 0);
  await staff.context().close();

  await owner.goto(`${base}${APP_BASE}/members`);
  const ownerAdd = owner.locator("section", { hasText: "Add someone before they sign in" }).locator("form");
  assert.deepEqual(await ownerAdd.locator("select[name=role] option").allInnerTexts(), ["Customer", "Employee", "Admin", "Super"]);
  await ownerAdd.locator("input[name=email]").fill(ACCOUNTS.deputy.email);
  await ownerAdd.locator("select[name=role]").selectOption("super");
  await ownerAdd.getByRole("button", { name: "Add Person" }).click();
  await owner.locator("p[role=status]", { hasText: `Added ${ACCOUNTS.deputy.email} as super` }).waitFor();
  const deputy = await signIn(ACCOUNTS.deputy);
  assert.equal(await deputy.locator(`nav a[href="${APP_BASE}/settings"]`).count(), 1);
  assert.equal((await deputy.goto(`${base}${APP_BASE}/settings`)).status(), 200);
  await deputy.context().close();

  const admins = await signIn(ACCOUNTS.staff);
  await admins.goto(`${base}${APP_BASE}/members`);
  const deputyRow = admins.locator(`tr[data-email="${ACCOUNTS.deputy.email}"]`);
  assert.match(await text(deputyRow), /Super/);
  assert.equal(await deputyRow.locator("select, button").count(), 0);
  const form = admins.locator(`tr[data-email="${ACCOUNTS.colleague.email}"] form`).first();
  await form.locator("input[name=email]").evaluate((input, email) => (input.value = email), ACCOUNTS.deputy.email);
  await form.locator("select[name=role]").selectOption("employee");
  await form.getByRole("button", { name: "Save" }).click();
  await admins.locator("p[role=alert]", { hasText: "Only a super can change a super" }).waitFor();
  assert.equal((await db.query("select role from iam_users where email = $1", [ACCOUNTS.deputy.email])).rows[0].role, "super");
  const { rows: attempts } = await db.query("select detail from audit_log where action = 'access.denied' and target = $1 and actor_email = $2 order by id", [ACCOUNTS.deputy.email, ACCOUNTS.staff.email]);
  assert.deepEqual(attempts.map((row) => row.detail.permission), ["super role", "change a super"]);
  await form.locator("input[name=email]").evaluate((input, email) => (input.value = email), ACCOUNTS.owner.email);
  await Promise.all([
    admins.waitForResponse((response) => response.request().method() === "POST" && response.url().startsWith(base)),
    form.getByRole("button", { name: "Save" }).click(),
  ]);
  assert.equal((await db.query("select count(*)::int as n from audit_log where action = 'access.denied' and target = $1 and actor_email = $2", [ACCOUNTS.owner.email, ACCOUNTS.staff.email])).rows[0].n, 1);
  await admins.context().close();

  await owner.goto(`${base}${APP_BASE}/members`);
  const ownersView = owner.locator(`tr[data-email="${ACCOUNTS.deputy.email}"]`);
  await ownersView.locator("select[name=role]").selectOption("admin");
  await ownersView.getByRole("button", { name: "Save" }).click();
  await owner.locator("p[role=status]", { hasText: `${ACCOUNTS.deputy.email} is now admin` }).waitFor();
  const stepped = await signIn(ACCOUNTS.deputy);
  assert.equal(await stepped.locator(`nav a[href="${APP_BASE}/settings"]`).count(), 0);
  assert.equal((await stepped.goto(`${base}${APP_BASE}/settings`)).status(), 404);
  await stepped.context().close();
  const { rows: moved } = await db.query("select detail from audit_log where action = 'iam.role_changed' and target = $1 order by id", [ACCOUNTS.deputy.email]);
  assert.deepEqual(moved.map((row) => `${row.detail.from} to ${row.detail.to}`), ["super to admin"]);
  await owner.context().close();
});

test("the audit log records who did what, for admins only", async () => {
  const admin = await signIn(ACCOUNTS.staff);
  const logs = new Map();
  for (const action of [
    "auth.signin",
    "iam.user_created",
    "org.created",
    "iam.role_changed",
    "iam.suspended",
    "iam.reinstated",
    "workflow.card_created",
    "workflow.card_moved",
    "dpdpa.scan_started",
    "access.denied",
  ]) {
    const group = action.split(".")[0];
    if (!logs.has(group)) {
      await admin.goto(`${base}${APP_BASE}/audit?group=${group}`);
      logs.set(group, await text(admin.locator("table")));
    }
    assert.ok(logs.get(group).includes(action), `${action} is not in the audit log`);
  }
  await admin.goto(`${base}${APP_BASE}/audit`);
  await admin.locator("select[name=group]").selectOption("iam");
  await admin.getByRole("button", { name: "Filter" }).click();
  await admin.waitForURL(/group=iam/);
  const actions = await admin.locator("tbody tr td:nth-child(3) div:last-child").allInnerTexts();
  assert.deepEqual(await admin.locator("thead th").allInnerTexts().then((heads) => heads.map((head) => head.trim().toLowerCase())), ["when", "who", "what", "on"]);
  const { rows: columns } = await db.query("select column_name from information_schema.columns where table_name = 'audit_log' and column_name = 'ip'");
  assert.equal(columns.length, 0, "audit_log still has an ip column");
  assert.ok(actions.length > 0 && actions.every((action) => action.startsWith("iam.")), `filtered: ${actions}`);

  const { rows } = await db.query(
    "select actor_email, actor_role, detail from audit_log where action = 'iam.role_changed' and target = $1 order by id desc limit 1",
    [ACCOUNTS.partner.email],
  );
  assert.deepEqual(rows[0], { actor_email: ACCOUNTS.staff.email, actor_role: "admin", detail: { from: "customer", to: "employee" } });

  const csv = await admin.request.get(`${base}/api/audit/export?group=org`);
  assert.equal(csv.status(), 200);
  const lines = (await csv.text()).trim().split("\n");
  assert.equal(lines[0], "id,at,actor_email,actor_role,action,target,detail");
  assert.ok(lines.slice(1).every((line) => line.includes(",org.")), "export ignored the filter");
  await admin.context().close();
});

test("an open tab on an older build is told to refresh", async () => {
  const page = await signIn(ACCOUNTS.staff);
  const version = await fetch(`${base}/api/version`);
  assert.equal(version.status, 200);
  assert.equal(version.headers.get("cache-control"), "public, max-age=0, must-revalidate");
  assert.equal(typeof (await version.json()).build, "string");
  await page.goto(`${base}${APP_BASE}/home`);
  await page.waitForLoadState("networkidle");
  assert.equal(await page.locator(".ui-toast").count(), 0, "a current tab was told to refresh");
  await page.route("**/api/version", (route) => route.fulfill({ json: { build: "a-newer-build" } }));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const toast = page.locator(".ui-toast");
  await toast.waitFor();
  assert.equal(await text(toast.locator(".ui-toast__text")), "Refresh for latest update");
  await toast.getByRole("button", { name: "Dismiss" }).click();
  assert.equal(await toast.count(), 0);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  assert.equal(await toast.count(), 0, "a dismissed toast came back");
  await page.unroute("**/api/version");
  await page.context().close();
});

test("pages fit a phone screen", async () => {
  const outsider = await signIn(ACCOUNTS.visitor);
  await outsider.setViewportSize({ width: 390, height: 844 });
  for (const path of [appPath("/home"), appPath("/readiness"), appPath("/services"), appPath("/account")]) {
    await outsider.goto(`${base}${path}`);
    assert.equal(await outsider.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${path} scrolls sideways for a guest`);
  }
  await outsider.context().close();
  const page = await signIn(ACCOUNTS.staff);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [appPath("/home"), appPath("/workflow"), appPath("/workflow/archived"), appPath("/organisations"), appPath("/members"), appPath("/audit"), appPath("/account"), appPath("/dpdpa"), appPath("/dpdpa/new"), appPath("/dpdpa/scans/scan-doon"), appPath("/dpdpa/law"), appPath("/queries"), appPath("/services"), appPath("/settings")]) {
    await page.goto(`${base}${path}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${path} scrolls sideways`);
  }
  await page.context().close();
  const owner = await signIn(ACCOUNTS.owner);
  await owner.setViewportSize({ width: 390, height: 844 });
  await owner.goto(`${base}${APP_BASE}/settings`);
  assert.equal(await owner.locator('[data-module="workflow"]').count(), 1, "the owner did not get Settings");
  assert.equal(await owner.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${appPath("/settings")} scrolls sideways`);
  await owner.context().close();
});

test("the sign-in page limits how many codes one visitor can ask for", async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${base}${appPath("/signin")}`);
  await page.waitForLoadState("networkidle");
  await page.fill("input[name=email]", "limit.probe@probe.example");
  await page.getByRole("button", { name: "Receive Mail OTP" }).click();
  await page.locator("input[name=code]").waitFor();
  let refused = false;
  for (let i = 0; i < 25 && !refused; i++) {
    await page.getByRole("button", { name: "Resend OTP" }).click();
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(() => {
      const button = [...document.querySelectorAll("button")].find((entry) => entry.textContent?.trim() === "Resend OTP");
      return !button || !button.disabled;
    });
    refused = (await page.getByRole("alert").filter({ hasText: "Too many requests" }).count()) > 0;
  }
  assert.ok(refused, "twenty-five code requests from one visitor were all accepted");
  await context.close();
});

test("signing out ends the session", async () => {
  const page = await signIn(ACCOUNTS.staff);
  await page.locator("nav[aria-label=Workspace]").getByRole("button", { name: "Sign Out" }).click();
  await page.waitForURL(`${base}${APP_BASE}/signin`);
  const cookies = (await page.context().cookies()).map((cookie) => cookie.name);
  assert.ok(!cookies.includes("authjs.session-token"), `session cookie still set: ${cookies}`);
  await page.goto(`${base}${APP_BASE}/home`);
  assert.equal(new URL(page.url()).pathname, appPath("/signin"));
  await page.context().close();
  const { rows } = await db.query("select count(*)::int as n from audit_log where action = 'auth.signout' and actor_email = $1", [ACCOUNTS.staff.email]);
  assert.ok(rows[0].n >= 1, "sign-out was not logged");
});

test("a signed-out visit to a workspace page goes to sign-in and, after sign-in, lands on that page", async () => {
  const response = await fetch(`${base}${APP_BASE}/workflow`, { redirect: "manual" });
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get("location"), base).pathname, appPath("/signin"));
  const page = await signIn(ACCOUNTS.staff, appPath("/workflow"));
  assert.equal(new URL(page.url()).pathname, appPath("/workflow"));
  await page.context().close();
  const elsewhere = await signIn(ACCOUNTS.staff, `${appPath("/signin")}?callbackUrl=${encodeURIComponent(`https://evil.example${appPath("/workflow")}`)}`);
  assert.equal(new URL(elsewhere.url()).origin, new URL(base).origin);
  assert.equal(new URL(elsewhere.url()).pathname, appPath("/home"));
  await elsewhere.context().close();
});

test("marketing pages stay static: no cookies, no session, whoever asks", async () => {
  for (const path of ["/", ...["dpdpa", "dpdpa/readiness", "contact"].map((name) => `/${name}`)]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("set-cookie"), null, `${path} set a cookie`);
    assert.match(response.headers.get("cache-control") ?? "", /s-maxage=\d+/, `${path} is not served as a static page`);
  }
});

test("the footer's Solutions links land on their cards on Home, and the cards and the footer read one list", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const links = await page.locator('footer a[href^="/#"]').evaluateAll((anchors) => anchors.map((a) => [a.textContent.trim(), a.getAttribute("href")]));
  assert.equal(links.length, 9, "the footer lists the nine problems");
  const cards = await page.locator("#solutions ul > li[id]").evaluateAll((items) => items.map((li) => li.id));
  assert.deepEqual(cards, links.map(([, href]) => href.slice(2)), "a footer link has no card, or a card no link");
  await page.goto(`${base}/#talent-constraints`);
  await page.waitForFunction(() => {
    const box = document.getElementById("talent-constraints")?.getBoundingClientRect();
    return box && box.top >= 0 && box.top < 400;
  });
  assert.equal(await page.locator("#solutions").count(), 1);
  await page.waitForFunction(() => document.getElementById("talent-constraints")?.dataset.active === "true");
  await page.close();
});

test("the problem menu opens on hover, picks one fix at a time, and works from the keyboard", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const shown = () => page.locator("#solutions li[data-active=true]").evaluateAll((items) => items.map((li) => li.id));
  const trigger = page.locator(".picks__trigger");
  const menu = page.locator("#problem-menu");
  assert.deepEqual(await shown(), ["high-it-costs"]);
  assert.equal(await menu.isVisible(), false, "the menu is closed until it is asked for");

  await trigger.hover();
  await menu.getByRole("button", { name: "Technology Debt" }).click();
  assert.deepEqual(await shown(), ["technology-debt"]);
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");
  assert.equal(await trigger.innerText(), "Technology Debt");
  await page.locator("#high-it-costs a").waitFor({ state: "hidden" });
  const visible = page.locator("#solutions a:visible");
  assert.equal(await visible.count(), 1, "only the picked problem offers its request link");
  assert.equal(await visible.getAttribute("href"), appPath("/services?request=technology-debt#request"));

  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  assert.equal(await trigger.getAttribute("aria-expanded"), "true");
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Technology Debt");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.deepEqual(await shown(), ["lack-of-automation"]);
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains("picks__trigger")), true, "focus returns to the menu");

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");
  assert.deepEqual(await shown(), ["lack-of-automation"], "Escape closes without picking");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  assert.deepEqual(await shown(), ["execution-bottlenecks"]);
  await page.close();
});

test("a finished anonymous readiness check goes to sign-in, and is the visitor's check in the workspace", async () => {
  const person = ACCOUNTS.saver;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const posts = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && new URL(request.url()).origin === new URL(base).origin) posts.push(request.url());
  });
  await page.goto(`${base}/dpdpa/readiness`);
  const answer = (key) => (key.startsWith("notice.") ? "partly" : key.startsWith("governance.") ? "no" : "yes");
  assert.equal(await takeReadiness(page, { organisation: "Saver Clinic", sector: "Healthcare", size: "M", kids: "no", answer }), 19);
  await page.waitForURL((url) => url.pathname === appPath("/signin"));
  assert.equal(new URL(page.url()).searchParams.get("callbackUrl"), appPath("/readiness?save=1"));
  assert.deepEqual(posts, [], "the browser posted something before sign-in");
  assert.equal((await db.query("select count(*)::int as n from dpdpa_runs where started_by = $1", [person.email])).rows[0].n, 0, "stored before sign-in");
  await codeLogin(page, person);
  await page.waitForURL(/\/readiness\?check=answers-/);
  const jobId = new URL(page.url()).searchParams.get("check");

  assert.equal(await page.locator(`[data-preview="${jobId}"]`).count(), 1);
  assert.match(await text(page.locator('[data-area="notice"]')), /Mostly in place/);
  assert.match(await text(page.locator('[data-area="consent"]')), /In place/);
  assert.match(await text(page.locator('[data-area="governance"]')), /Needs work/);
  assert.equal(await page.locator('[data-area="children"]').count(), 0);
  assert.match(await text(page.locator("main")), /Preview: 2 of 9 areas need work|Preview: 1 of 9 areas need work/);
  const { rows } = await db.query("select job_id, kind, status, organisation_name, children_data, answers from dpdpa_runs where started_by = $1", [person.email]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].job_id, jobId);
  assert.equal(rows[0].kind, "preview");
  assert.equal(rows[0].organisation_name, "Saver Clinic");
  assert.equal(rows[0].answers["governance.0"], "no");
  assert.equal(rows[0].answers["notice.1"], "partly");
  assert.equal((await db.query("select count(*)::int as n from queries where submitted_by = $1", [person.email])).rows[0].n, 0, "saving a check sent it to the team");
  assert.equal((await db.query("select count(*)::int as n from audit_log where action = 'readiness.check_saved' and actor_email = $1", [person.email])).rows[0].n, 1);
  await page.goto(`${base}${APP_BASE}/readiness?save=1`);
  await page.waitForLoadState("networkidle");
  assert.equal((await db.query("select count(*)::int as n from dpdpa_runs where started_by = $1", [person.email])).rows[0].n, 1, "the check was stored twice");
  await page.goto(`${base}${APP_BASE}/home`);
  assert.match(await text(page.locator("[aria-labelledby=readiness-preview]")), /saver clinic .*Preview/i);
  await page.goto(`${base}/dpdpa/readiness`);
  assert.equal(await takeReadiness(page, { organisation: "Saver Clinic", sector: "Healthcare", size: "M", kids: "no", answer }), 19);
  await page.waitForURL((url) => url.pathname === appPath("/readiness") && url.searchParams.has("check") && url.searchParams.get("check") !== jobId);
  assert.equal((await db.query("select count(*)::int as n from dpdpa_runs where started_by = $1", [person.email])).rows[0].n, 2, "the signed-in check was not stored once");
  await context.close();
});

test("a /contact inquiry appears in Queries for the team", async () => {
  const visitor = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await visitor.goto(`${base}/contact`);
  await visitor.fill("#inline-first", "Devika");
  await visitor.fill("#inline-company", "Nainital Traders");
  await visitor.fill("#inline-phone", "98765 11122");
  await visitor.fill("#inline-email", "devika@nainital.example");
  await visitor.fill("#inline-message", "We want the invoices keyed in automatically.");
  await visitor.locator("input[name=consent]").check({ force: true });
  await visitor.getByRole("button", { name: "Send Inquiry" }).click();
  assert.match(await text(visitor.locator(".site-form__done")), /Inquiry Received/);
  assert.equal(await visitor.locator(`.site-form__done a[href$="${APP_BASE}/home"]`, { hasText: "Open Your Free Workspace" }).count(), 1);
  await visitor.close();

  const team = await signIn(ACCOUNTS.colleague);
  await team.goto(`${base}${APP_BASE}/queries`);
  const query = team.locator("[data-query]", { hasText: "Nainital Traders" });
  assert.equal(await query.count(), 1);
  assert.match(await text(query), /Devika .*devika@nainital\.example .*Nainital Traders .*Website form/);
  await query.locator("summary").click();
  assert.match(await text(query), /Form contact/);
  assert.match(await text(query), /invoices keyed in automatically/);
  await team.context().close();
});

test("Request This Service: a home card leads a signed-out visitor through sign-in to the workspace form, and the request lands in Queries", async () => {
  const before = (await db.query("select count(*)::int as n from queries where source = 'services'")).rows[0].n;

  const anonymous = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await anonymous.goto(`${base}/`, { waitUntil: "networkidle" });
  assert.equal(await anonymous.locator("#manual-processes a").getAttribute("href"), appPath("/services?request=manual-processes#request"));
  await anonymous.locator(".picks__trigger").hover();
  await anonymous.locator("#problem-menu").getByRole("button", { name: "Manual Processes" }).click();
  await anonymous.locator("#problem-menu").waitFor({ state: "hidden" });
  await anonymous.locator("#manual-processes a").waitFor({ state: "visible" });
  await anonymous.locator("#manual-processes a").evaluate((link) => link.click());
  await anonymous.waitForURL((url) => url.pathname === appPath("/signin"));
  assert.equal(new URL(new URL(anonymous.url()).searchParams.get("callbackUrl"), base).pathname, appPath("/services"));
  assert.equal((await db.query("select count(*)::int as n from queries where source = 'services'")).rows[0].n, before);
  await anonymous.close();

  const person = ACCOUNTS.requester;
  const visitor = await signIn(person);
  await visitor.goto(`${base}/`, { waitUntil: "networkidle" });
  await visitor.locator(".picks__trigger").hover();
  await visitor.locator("#problem-menu").getByRole("button", { name: "Talent Constraints" }).click();
  await visitor.locator("#problem-menu").waitFor({ state: "hidden" });
  await visitor.locator("#talent-constraints a").waitFor({ state: "visible" });
  await visitor.locator("#talent-constraints a").click();
  await visitor.waitForURL((url) => url.pathname === appPath("/services"));
  assert.equal(await visitor.inputValue("#request-form select[name=service]"), "talent-constraints");
  await visitor.fill("#request-form textarea[name=message]", "Two backend developers from the Doon pipeline by March.");
  await visitor.getByRole("button", { name: "Send Request" }).click();
  await visitor.waitForFunction(() => new URL(location.href).searchParams.has("sent"));
  const ref = new URL(visitor.url()).searchParams.get("sent");
  assert.match(ref, /^Q-\d+$/);
  const row = (await db.query("select source, topic, submitted_by, submitted_role, message from queries where id = $1", [Number(ref.slice(2))])).rows[0];
  assert.equal(row.source, "services");
  assert.equal(row.topic, "Talent Constraints");
  assert.equal(row.submitted_by, person.email);
  assert.equal(row.message, "Two backend developers from the Doon pipeline by March.");
  assert.equal((await db.query("select count(*)::int as n from queries where source = 'services'")).rows[0].n, before + 1);

  await visitor.goto(`${base}${APP_BASE}/services`);
  assert.match(await text(visitor.locator(`[data-request="${ref}"]`)), /Talent Constraints/);
  await visitor.context().close();
  const team = await signIn(ACCOUNTS.colleague);
  await team.goto(`${base}${APP_BASE}/queries?q=${encodeURIComponent("Doon pipeline")}`);
  const query = team.locator(`[data-query="${ref}"]`);
  assert.match(await text(query), /Talent Constraints .*New .*requester@elsewhere\.example/);
  await team.context().close();
});

test("a guest who starts from the scan band reaches the free-scan limit and is told so", async () => {
  const person = ACCOUNTS.scanner;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${base}/dpdpa`);
  const band = page.locator("#scan");
  assert.match(await text(band), /You sign in to start/);
  assert.equal(await band.locator("a[data-scan-cta]").getAttribute("href"), appPath("/dpdpa/new"));
  await band.locator("a[data-scan-cta]").click();
  await page.waitForURL((url) => url.pathname === appPath("/signin"));
  assert.equal(new URL(new URL(page.url()).searchParams.get("callbackUrl"), base).pathname, appPath("/dpdpa/new"));
  await codeLogin(page, person);
  await page.waitForURL((url) => url.pathname === appPath("/dpdpa/new"));
  assert.match(await text(page.locator("main")), /3 of 3 free scans left/);
  const scan = async (site) => {
    await page.goto(`${base}${APP_BASE}/dpdpa/new`);
    await page.fill("input[name=url]", site);
    await page.locator("input[name=children][value=no]").check({ force: true });
    await page.check("input[name=attest]");
    await page.getByRole("button", { name: "Start Scan" }).click();
    await page.waitForURL(/\/dpdpa\/jobs\/job-\d+/);
  };
  for (const site of ["first-band.example", "second-band.example", "third-band.example"]) await scan(site);
  await page.goto(`${base}${APP_BASE}/dpdpa/new`);
  assert.match(await text(page.locator("main")), /You have used your 3 free scans/);
  assert.equal(await page.getByRole("button", { name: "Start Scan" }).isDisabled(), true);
  assert.equal((await db.query("select count(*)::int as n from dpdpa_runs where kind = 'scan' and started_by = $1", [person.email])).rows[0].n, 3);
  await context.close();
});

test("flush-logs empties the logs, and only when told which database", async () => {
  const script = new URL("../scripts/flush-logs.mjs", import.meta.url).pathname;
  const flush = (...args) =>
    new Promise((resolve) =>
      execFile(process.execPath, [script, ...args], { env: { ...process.env, DATABASE_URL } }, (error, stdout, stderr) =>
        resolve({ code: error ? error.code : 0, stdout, stderr }),
      ),
    );
  const counts = async () =>
    (
      await db.query(
        `select (select count(*) from audit_log)::int as audit,
                (select count(*) from iam_users)::int as people, (select count(*) from queries)::int as queries,
                (select count(*) from workflow_cards)::int as cards, (select count(*) from app_modules)::int as modules`,
      )
    ).rows[0];
  const before = await counts();
  assert.ok(before.audit > 0 && before.people > 0, `nothing to flush: ${JSON.stringify(before)}`);
  const database = decodeURIComponent(new URL(DATABASE_URL).pathname.slice(1));
  const target = `${database}@${new URL(DATABASE_URL).hostname}`;

  const look = await flush();
  assert.equal(look.code, 0);
  assert.match(look.stdout, /audit_log\s+[\d,]+ rows/);
  assert.match(look.stdout, /Dry run: nothing was changed/);
  assert.ok(look.stdout.includes(`--confirm=${target}`), `the look does not print what to confirm: ${look.stdout}`);
  for (const wrongName of ["somewhere_else", database, `${database}@another.host`]) {
    const wrong = await flush(`--confirm=${wrongName}`);
    assert.equal(wrong.code, 1, `--confirm=${wrongName} was accepted`);
    assert.match(wrong.stderr, /Nothing was changed/);
  }
  assert.equal((await flush("--yes")).code, 1, "an unknown option was accepted");
  assert.deepEqual(await counts(), before);

  const done = await flush(`--confirm=${target}`);
  assert.equal(done.code, 0, done.stderr);
  const after = await counts();
  assert.deepEqual(after, { ...before, audit: 1 });
  const { rows: trace } = await db.query("select actor_email, action, detail from audit_log");
  assert.equal(trace.length, 1);
  assert.equal(trace[0].action, "system.logs_flushed");
  assert.equal(trace[0].detail.removed.audit_log, before.audit);

  const again = await flush(`--confirm=${target}`);
  assert.equal(again.code, 0);
  assert.match(again.stdout, /already empty/);
  assert.equal((await db.query("select detail from audit_log")).rows[0].detail.removed.audit_log, before.audit);

  const admin = await signIn(ACCOUNTS.staff);
  await admin.goto(`${base}${APP_BASE}/audit?group=system`);
  assert.match(await text(admin.locator("table")), /Flushed the logs system\.logs_flushed/);
  await admin.context().close();
});

test("the public form limits how fast one visitor can post", async () => {
  const answers = [];
  for (let i = 0; i < 25; i++) {
    const response = await fetch(`${base}/api/inquire`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: "{}" });
    answers.push(response.status);
    if (response.status === 429) assert.equal(response.headers.get("retry-after"), "60");
  }
  assert.ok(answers.includes(429), `no limit was applied: ${answers.join(",")}`);
  assert.ok(answers.every((code) => code === 400 || code === 429), `unexpected answers: ${answers.join(",")}`);
});

test("a first sign-in gets the workspace tour, which moves with Prev and Next, and Escape is remembered", async () => {
  const page = await signIn(ACCOUNTS.newcomer);
  const tour = page.getByRole("dialog");
  await tour.waitFor();
  assert.match(await text(tour), /Step 1 of \d+/);
  assert.match(await text(tour), /Welcome to PineBrook Accounts/);
  assert.equal(await page.locator(".tour__hole").count(), 0, "the welcome step spotlights an element");
  await tour.getByRole("button", { name: "Next" }).click();
  assert.match(await text(tour), /Step 2 of \d+/);
  assert.match(await text(tour), /Home/);
  assert.equal(await page.locator(".tour__hole").count(), 1, "the Home step does not spotlight its link");
  assert.ok(await page.locator(".tour__pointer").count(), "the Home step has no pointer");
  await tour.getByRole("button", { name: "Prev" }).click();
  assert.match(await text(tour), /Step 1 of \d+/);
  await page.keyboard.press("Escape");
  await tour.waitFor({ state: "detached" });
  await page.reload();
  await page.waitForLoadState("networkidle");
  assert.equal(await page.getByRole("dialog").count(), 0, "the tour came back after Escape");
  await page.getByRole("button", { name: "Guide" }).click();
  await tour.waitFor();
  assert.match(await text(tour), /Step 1 of \d+/);
  const steps = Number((await text(tour)).match(/Step 1 of (\d+)/)[1]);
  for (let n = 1; n < steps; n++) await tour.getByRole("button", { name: "Next" }).click();
  assert.match(await text(tour), /Guide/);
  assert.equal(await page.locator(".tour__hole").count(), 1, "the last step does not spotlight Guide");
  await tour.getByRole("button", { name: "Finish" }).click();
  await tour.waitFor({ state: "detached" });
  await page.close();
});

test("a client books a DPDPA Enquiries call from the report", async () => {
  const booking = await startApp({
    ...appEnv,
    NODE_OPTIONS: "--import ./e2e/google-mock.mjs",
    E2E_GOOGLE_URL: `${target.url}/google`,
    AUTH_GOOGLE_ID: "e2e-id",
    AUTH_GOOGLE_SECRET: "e2e-secret",
    GOOGLE_CALENDAR_REFRESH_TOKEN: "e2e-refresh",
  });
  const mainBase = base;
  base = booking.url;
  try {
    const { email } = ACCOUNTS.booker;
    await (await signIn(ACCOUNTS.booker)).context().close();
    await db.query("insert into organisations (id, name, plan) values ('hill-retail', 'Hill Retail', 'full')");
    await db.query("update iam_users set role = 'customer', organisation_id = 'hill-retail' where email = $1", [email]);
    const client = await signIn(ACCOUNTS.booker);
    await client.goto(`${base}${APP_BASE}/dpdpa`);
    await db.query(
      "insert into dpdpa_runs (job_id, scan_id, kind, url, site, started_by, started_role, status) values ('job-booking', 'scan-doon', 'scan', 'https://www.doonretail.example/', 'www.doonretail.example', $1, 'client', 'succeeded')",
      [email],
    );
    const report = `${base}${APP_BASE}/dpdpa/scans/scan-doon`;
    assert.equal((await client.request.get(`${base}/api/dpdpa/scans/scan-other/slots`)).status(), 403, "a client read free times for someone else's report");
    await client.goto(report);
    const modal = client.getByRole("dialog", { name: "DPDPA Enquiries" });
    const connect = client.getByRole("button", { name: "Connect with expert" });

    calendar.down = true;
    await connect.click();
    await modal.getByText("No times can be booked right now.").waitFor();
    assert.equal(await modal.getByRole("button", { name: "Send a written request" }).count(), 1);
    await modal.getByRole("button", { name: "Close" }).click();
    calendar.down = false;

    await connect.click();
    await modal.getByRole("button", { name: "Next month" }).waitFor();
    const { slots } = await (await client.request.get(`${base}/api/dpdpa/scans/scan-doon/slots`)).json();
    assert.ok(Date.parse(slots[0]) - Date.now() >= 12 * 3_600_000 - 60_000, "a call is offered with less than 12 hours of notice");
    const confirm = modal.getByRole("button", { name: "Confirm booking" });
    assert.equal(await confirm.isDisabled(), true);

    calendar.busy.push({ start: slots[0], end: new Date(Date.parse(slots[0]) + 1_800_000).toISOString() });
    await modal.locator(`input[value="${slots[0]}"]`).check({ force: true });
    await confirm.click();
    await modal.getByRole("alert").filter({ hasText: "That time was just taken" }).waitFor();
    assert.equal(calendar.events.length, 0);
    assert.equal(await modal.locator(`input[value="${slots[0]}"]`).count(), 0, "a taken time is still offered");

    const open = modal.locator("input[name=slot]").first();
    const start = await open.getAttribute("value");
    await open.check({ force: true });
    await confirm.click();
    await modal.getByText("Your call is booked for").waitFor();
    assert.equal(calendar.events.length, 1);
    const [event] = calendar.events;
    assert.equal(event.summary, "DPDPA Enquiries: www.doonretail.example");
    assert.equal(event.start.dateTime, start);
    assert.deepEqual(event.attendees, [{ email: "bharats@pinebrooktechnologies.com" }, { email: "sales@pinebrooktechnologies.com" }, { email }, { email: "yashvardhan.singh@pinebrooktechnologies.com", optional: true }]);

    await modal.getByRole("button", { name: "Done" }).click();
    assert.match(await text(client.locator("[data-call]")), /IST Open Google Meet link/);
    assert.equal(await connect.count(), 0, "a second call can be booked for the same report");
    const [saved] = (await db.query("select topic, data from queries where link = 'scan:scan-doon' and submitted_by = $1", [email])).rows;
    assert.equal(saved.topic, "DPDPA Enquiries call: www.doonretail.example");
    assert.equal(saved.data.callStart, start);
    await client.context().close();
  } finally {
    base = mainBase;
    booking.child.kill();
  }
});
