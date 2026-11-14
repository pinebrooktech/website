// End-to-end run of the built app: Google sign-in through a stand-in provider, the dashboard,
// the delivery workflow, the uptime cron and the public status page, against a real Postgres.
//
//   npm run build
//   E2E_DATABASE_URL=postgres://postgres:postgres@localhost:5432/accounts_e2e npm run e2e
//
// The run deletes the app's tables in that database, so it refuses anything but a local one
// unless E2E_ALLOW_REMOTE_DB=1.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import pg from "pg";
import { chromium } from "playwright";
import { startFakeGoogle } from "./fake-google.mjs";

const DATABASE_URL = process.env.E2E_DATABASE_URL;
const CLIENT = { clientId: "e2e-client", clientSecret: randomBytes(12).toString("hex") };
const CRON_SECRET = randomBytes(12).toString("hex");

const ACCOUNTS = {
  staff: { sub: "1001", email: "priya@pinebrooktechnologies.com", name: "Priya Negi", email_verified: true },
  colleague: { sub: "1002", email: "rahul@pinebrooktechnologies.com", name: "Rahul Bhatt", email_verified: true },
  unverified: { sub: "1003", email: "mallory@pinebrooktechnologies.com", name: "Mallory", email_verified: false },
  outsider: { sub: "1004", email: "ananya@doonretail.example", name: "Ananya Rawat", email_verified: true },
  partner: { sub: "1005", email: "guest@partner.example", name: "Guest Partner", email_verified: true },
};

let google;
let target;
let app;
let base;
let browser;
let db;
const hooks = [];
/** Emails the app sent through its Resend client, captured by the stand-in service. */
const mail = [];

async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

/** An HTTP service the uptime monitor checks. Its health is switched by the test. */
async function startTarget() {
  let mode = "ok";
  const server = createServer((request, response) => {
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
    if (request.url === "/hook") {
      let body = "";
      request.on("data", (chunk) => (body += chunk));
      request.on("end", () => {
        hooks.push(JSON.parse(body));
        response.end("ok");
      });
      return;
    }
    if (mode === "down") {
      response.writeHead(503);
      return response.end("unavailable");
    }
    response.end("healthy");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    set: (next) => (mode = next),
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

async function startApp(env) {
  const port = await freePort();
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, ...env, PORT: String(port), AUTH_URL: `http://localhost:${port}` },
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

/** Signs in through the app's own button and the provider's account chooser, as a person would. */
async function signIn(account) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto(`${base}/signin`);
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await page.waitForURL(`${google.issuer}/authorize**`);
  await page.getByRole("link", { name: account.email }).click();
  await page.waitForLoadState("networkidle");
  return page;
}

const runCron = (secret = CRON_SECRET) => fetch(`${base}/api/cron/ping`, { headers: { authorization: `Bearer ${secret}` } });
const text = async (locator) => (await locator.innerText()).replace(/\s+/g, " ").trim();

before(async () => {
  assert.ok(DATABASE_URL, "Set E2E_DATABASE_URL to a Postgres database the test may wipe.");
  const host = new URL(DATABASE_URL).hostname;
  assert.ok(
    ["localhost", "127.0.0.1", "::1"].includes(host) || process.env.E2E_ALLOW_REMOTE_DB === "1",
    `Refusing to wipe tables on ${host}. Use a local database, or set E2E_ALLOW_REMOTE_DB=1.`,
  );

  db = new pg.Pool({ connectionString: DATABASE_URL });
  await db.query(
    "drop table if exists uptime_events, uptime_incidents, uptime_checks, uptime_days, uptime_monitors, workflow_cards cascade",
  );

  google = await startFakeGoogle({ ...CLIENT, accounts: Object.values(ACCOUNTS) });
  target = await startTarget();
  app = await startApp({
    NODE_ENV: "production",
    DATABASE_URL,
    AUTH_SECRET: randomBytes(32).toString("base64"),
    AUTH_GOOGLE_ID: CLIENT.clientId,
    AUTH_GOOGLE_SECRET: CLIENT.clientSecret,
    AUTH_GOOGLE_ISSUER: google.issuer,
    ACCESS_ALLOWED_DOMAINS: "",
    ACCESS_ALLOWED_EMAILS: ACCOUNTS.partner.email,
    CRON_SECRET,
    ALERT_WEBHOOK_URL: `${target.url}/hook`,
    RESEND_API_KEY: "e2e-resend-key",
    RESEND_API_URL: `${target.url}/mail`,
    MAIL_FROM: "PineBrook Accounts <accounts@pinebrooktechnologies.com>",
    UPTIME_ALLOW_PRIVATE: "1",
  });
  base = app.url;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  app?.child.kill();
  await google?.close();
  await target?.close();
  await db?.end();
});

test("signed-out visitors reach only sign-in and the status page", async () => {
  const home = await fetch(`${base}/home`, { redirect: "manual" });
  assert.equal(home.status, 307);
  assert.match(home.headers.get("location") ?? "", /\/signin/);

  const status = await fetch(`${base}/status`);
  assert.equal(status.status, 200);
  assert.match(await status.text(), /Nothing is being/);

  assert.equal((await runCron("wrong")).status, 401);
});

test("Google sign-in rejects an unverified email address", async () => {
  const page = await signIn(ACCOUNTS.unverified);
  assert.match(page.url(), /\/signin\?error=AccessDenied/);
  assert.match(await text(page.locator("p[role=alert]")), /not verified/);
  await page.context().close();
});

test("an account from an unknown domain waits for approval", async () => {
  const page = await signIn(ACCOUNTS.outsider);
  assert.equal(new URL(page.url()).pathname, "/access");
  assert.match(await text(page.locator("header")), new RegExp(ACCOUNTS.outsider.email));

  const workflow = await page.goto(`${base}/workflow`);
  assert.equal(new URL(page.url()).pathname, "/access", "the workspace stays closed");
  assert.ok(workflow);

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(`${base}/signin`);
  await page.context().close();
});

test("staff sign in with a code emailed to them", async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${base}/signin`);

  // An address that would not get in gets the same reply and no email.
  await page.fill("input[name=email]", "someone@gmail.com");
  await page.getByRole("button", { name: "Email Me a Code" }).click();
  await page.getByRole("status").filter({ hasText: "If someone@gmail.com can sign in here" }).waitFor();
  assert.equal(mail.length, 0);

  await page.getByRole("button", { name: "Use a Different Email" }).click();
  await page.fill("input[name=email]", ACCOUNTS.colleague.email.toUpperCase());
  await page.getByRole("button", { name: "Email Me a Code" }).click();
  await page.locator("input[name=code]").waitFor();
  assert.equal(mail.length, 1);
  const [sent] = mail;
  assert.equal(sent.auth, "Bearer e2e-resend-key");
  assert.deepEqual(sent.to, [ACCOUNTS.colleague.email]);
  const code = sent.subject.match(/^(\d{6}) is your PineBrook Accounts sign-in code$/)?.[1];
  assert.ok(code, `no code in subject: ${sent.subject}`);
  assert.match(sent.text, new RegExp(code));

  // A second request within a minute keeps the first code instead of sending another.
  await page.getByRole("button", { name: "Send a New Code" }).click();
  await page.waitForLoadState("networkidle");
  assert.equal(mail.length, 1);

  const wrong = code === "000000" ? "111111" : "000000";
  await page.fill("input[name=code]", wrong);
  await page.getByRole("button", { name: "Sign In" }).click();
  assert.match(await text(page.locator("p[role=alert]")), /wrong or has expired/);

  await page.fill("input[name=code]", code);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL(`${base}/home`);
  assert.match(await text(page.locator("nav")), /Rahul/);
  await context.close();

  // The code works once.
  const again = await browser.newContext();
  const second = await again.newPage();
  await second.goto(`${base}/signin`);
  await second.fill("input[name=email]", ACCOUNTS.colleague.email);
  await second.getByRole("button", { name: "Email Me a Code" }).click();
  await second.fill("input[name=code]", code);
  await second.getByRole("button", { name: "Sign In" }).click();
  assert.match(await text(second.locator("p[role=alert]")), /wrong or has expired/);
  await again.close();
});

test("staff sign in with Google and land on the dashboard", async () => {
  const page = await signIn(ACCOUNTS.staff);
  assert.equal(new URL(page.url()).pathname, "/home");
  assert.match(await text(page.locator("h1")), /^[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]+\.$/);
  assert.match(await text(page.locator("section", { hasText: "Your work" })), /No open cards are assigned to Priya/);
  assert.equal(await page.locator('nav a[href="/workflow"]').count(), 1);
  await page.context().close();
});

test("the workflow board creates, imports and moves cards, and the dashboard follows", async () => {
  const page = await signIn(ACCOUNTS.staff);
  await page.goto(`${base}/workflow`);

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

  await page.goto(`${base}/home`);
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
  await page.goto(`${base}/workflow`);
  assert.deepEqual(await page.locator('section[aria-label="In Progress"] .wf-title').allInnerTexts(), [
    "Approval reminder email",
    "Webhook retries",
  ]);
  await page.goto(`${base}/home`);
  assert.match(await text(page.locator("main > section").first()), /Your cards 1 1 in progress/i);
  await page.context().close();
});

test("uptime checks open and resolve incidents on the dashboard and status page", async () => {
  const page = await signIn(ACCOUNTS.staff);
  await page.goto(`${base}/uptime`);
  await page.fill("input[name=name]", "Customer portal");
  await page.fill("input[name=url]", `${target.url}/health`);
  await page.fill("input[name=keyword]", "healthy");
  await page.check("input[name=public]");
  await page.getByRole("button", { name: "Add Monitor" }).click();
  // The form posts to the page it is on, so wait for the new row rather than a URL.
  await page.locator("#monitors").getByText("Up", { exact: true }).waitFor();

  target.set("down");
  assert.equal((await runCron()).status, 200);
  const second = await (await runCron()).json();
  assert.equal(second.opened, 1);

  await page.goto(`${base}/home`);
  assert.match(await text(page.locator("section", { hasText: "Needs attention" })), /Customer portal is down/);
  assert.match(await text(page.locator("section", { hasText: "Services" }).last()), /Customer portal Down/);

  const status = await browser.newPage();
  await status.goto(`${base}/status`);
  assert.equal(await text(status.locator("h1")), "One service is down.");

  target.set("ok");
  assert.equal((await (await runCron()).json()).resolved, 1);
  await status.reload();
  assert.equal(await text(status.locator("h1")), "All services are operational.");
  assert.match(await text(status.locator("section", { hasText: "Past incidents" })), /Customer portal Unavailable\. Resolved in/);
  await status.close();

  assert.deepEqual(
    hooks.map((hook) => hook.event),
    ["opened", "resolved"],
  );
  await page.context().close();
});

test("an allow-listed partner gets the workspace but not the workflow", async () => {
  const page = await signIn(ACCOUNTS.partner);
  assert.equal(new URL(page.url()).pathname, "/home");
  assert.equal(await page.locator('nav a[href="/workflow"]').count(), 0);
  assert.equal(await page.locator("section", { hasText: "Your work" }).count(), 0);
  await page.goto(`${base}/workflow`);
  assert.match(await text(page.locator("main")), /open to pinebrooktechnologies\.com accounts only/);
  await page.context().close();
});

test("pages fit a phone screen", async () => {
  const page = await signIn(ACCOUNTS.staff);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/home", "/workflow", "/uptime", "/status"]) {
    await page.goto(`${base}${path}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${path} scrolls sideways`);
  }
  await page.context().close();
});

test("signing out ends the session", async () => {
  const page = await signIn(ACCOUNTS.staff);
  await page.goto(`${base}/account`);
  await page.getByRole("button", { name: "Sign Out" }).first().click();
  await page.waitForURL(`${base}/signin`);
  const cookies = (await page.context().cookies()).map((cookie) => cookie.name);
  assert.ok(!cookies.includes("authjs.session-token"), `session cookie still set: ${cookies}`);
  await page.goto(`${base}/home`);
  assert.equal(new URL(page.url()).pathname, "/signin");
  await page.context().close();
});
