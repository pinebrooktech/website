#!/usr/bin/env node
// Sets up production for PineBrook Accounts: a Neon database, the Vercel project and its
// environment variables, the accounts.pinebrooktechnologies.com domain, and optionally a deploy.
// Safe to run again: it reuses what exists and never rotates AUTH_SECRET or CRON_SECRET.
//
//   VERCEL_TOKEN=… NEON_API_KEY=… RESEND_API_KEY=… node scripts/provision.mjs --deploy
//
// --dry-run   read only: checks the tokens and prints what would change
// --deploy    deploy to production with the Vercel CLI at the end
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const env = process.env;
const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry-run");

const VERCEL_API = env.VERCEL_API_URL ?? "https://api.vercel.com";
const NEON_API = env.NEON_API_URL ?? "https://console.neon.tech/api/v2";
const PROJECT = env.VERCEL_PROJECT ?? "accounts";
const DOMAIN = env.DOMAIN ?? "accounts.pinebrooktechnologies.com";
const REPO = env.GITHUB_REPO ?? "pinebrooktech/Accounts";
const NEON_PROJECT = env.NEON_PROJECT ?? "pinebrook-accounts";
// Keep the database next to the functions: vercel.json runs them in sin1 (Singapore).
const NEON_REGION = env.NEON_REGION ?? "aws-ap-southeast-1";

const step = (text) => console.log(`\n${text}`);
const note = (text) => console.log(`  ${text}`);
const fail = (text) => {
  console.error(`\n${text}`);
  process.exit(1);
};

async function call(base, token, method, path, body) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  return { status: response.status, ok: response.ok, data };
}

const team = env.VERCEL_TEAM_ID ? `teamId=${encodeURIComponent(env.VERCEL_TEAM_ID)}` : "";
const withTeam = (path) => (team ? `${path}${path.includes("?") ? "&" : "?"}${team}` : path);
const vercel = (method, path, body) => call(VERCEL_API, env.VERCEL_TOKEN, method, withTeam(path), body);
const neon = (method, path, body) => call(NEON_API, env.NEON_API_KEY, method, path, body);
const explain = (result) => result.data?.error?.message ?? result.data?.message ?? JSON.stringify(result.data);

if (!env.VERCEL_TOKEN) fail("Set VERCEL_TOKEN (Vercel > Account Settings > Tokens).");
if (!env.DATABASE_URL && !env.NEON_API_KEY) fail("Set DATABASE_URL to a Neon pooled connection string, or NEON_API_KEY to create one.");

step(DRY ? "Dry run. Nothing will be changed." : "Provisioning.");

// 1. Vercel account
const me = await vercel("GET", "/v2/user");
if (!me.ok) fail(`Vercel rejected the token: ${explain(me)}`);
note(`Vercel: signed in as ${me.data.user.username}${env.VERCEL_TEAM_ID ? `, team ${env.VERCEL_TEAM_ID}` : ""}.`);

// 2. Database
let databaseUrl = env.DATABASE_URL;
if (databaseUrl) {
  step("Database: using DATABASE_URL as given.");
} else {
  step(`Database: Neon project "${NEON_PROJECT}".`);
  const org = env.NEON_ORG_ID ? `&org_id=${encodeURIComponent(env.NEON_ORG_ID)}` : "";
  const found = await neon("GET", `/projects?search=${encodeURIComponent(NEON_PROJECT)}${org}`);
  if (!found.ok) fail(`Neon rejected the key: ${explain(found)}`);
  let project = found.data.projects?.find((entry) => entry.name === NEON_PROJECT);
  if (project) {
    note(`Found ${project.id} in ${project.region_id}.`);
  } else if (DRY) {
    note(`Would create it in ${NEON_REGION} with Postgres 17.`);
  } else {
    const created = await neon("POST", "/projects", {
      project: { name: NEON_PROJECT, region_id: NEON_REGION, pg_version: 17, ...(env.NEON_ORG_ID ? { org_id: env.NEON_ORG_ID } : {}) },
    });
    if (!created.ok) fail(`Could not create the Neon project: ${explain(created)}`);
    project = created.data.project;
    note(`Created ${project.id} in ${project.region_id}.`);
  }
  if (project) {
    const database = env.NEON_DATABASE ?? "neondb";
    const role = env.NEON_ROLE ?? "neondb_owner";
    // A new project's branch takes a few seconds before it hands out connection strings.
    for (let attempt = 0; attempt < 20 && !databaseUrl; attempt++) {
      const uri = await neon("GET", `/projects/${project.id}/connection_uri?database_name=${database}&role_name=${role}&pooled=true`);
      if (uri.ok && uri.data.uri) databaseUrl = uri.data.uri;
      else await new Promise((resolve) => setTimeout(resolve, 3000));
    }
    if (!databaseUrl)
      fail(`Neon did not return a connection string for ${database} as ${role}. Set NEON_DATABASE and NEON_ROLE if you renamed them.`);
    note("Pooled connection string ready.");
  }
}

// 3. Vercel project
step(`Vercel project "${PROJECT}".`);
let project = (await vercel("GET", `/v9/projects/${encodeURIComponent(PROJECT)}`)).data;
if (project?.id) {
  note(`Found ${project.id}${project.link?.repo ? `, linked to ${project.link.org ?? ""}/${project.link.repo}` : ", not linked to Git"}.`);
} else if (DRY) {
  note(`Would create it for Next.js, linked to github.com/${REPO}.`);
  project = null;
} else {
  let created = await vercel("POST", "/v11/projects", {
    name: PROJECT,
    framework: "nextjs",
    gitRepository: { type: "github", repo: REPO },
  });
  if (!created.ok) {
    note(`Could not link github.com/${REPO}: ${explain(created)}`);
    note("Creating it without Git. Connect the repository later in the project's Git settings.");
    created = await vercel("POST", "/v11/projects", { name: PROJECT, framework: "nextjs" });
  }
  if (!created.ok) fail(`Could not create the Vercel project: ${explain(created)}`);
  project = created.data;
  note(`Created ${project.id}.`);
}

// 4. Environment variables
step("Environment variables.");
const existing = new Set(
  project ? ((await vercel("GET", `/v9/projects/${project.id}/env`)).data?.envs ?? []).map((entry) => entry.key) : [],
);
const everywhere = ["production", "preview"];
const wanted = [
  { key: "DATABASE_URL", value: databaseUrl, target: everywhere },
  { key: "AUTH_URL", value: `https://${DOMAIN}`, target: ["production"] },
];
if (!existing.has("AUTH_SECRET")) wanted.push({ key: "AUTH_SECRET", value: randomBytes(32).toString("base64"), target: everywhere });
if (!existing.has("CRON_SECRET")) wanted.push({ key: "CRON_SECRET", value: randomBytes(24).toString("hex"), target: everywhere });
if (env.QUERIES_INTAKE_SECRET) wanted.push({ key: "QUERIES_INTAKE_SECRET", value: env.QUERIES_INTAKE_SECRET, target: everywhere });
else if (!existing.has("QUERIES_INTAKE_SECRET")) {
  const value = randomBytes(24).toString("hex");
  wanted.push({ key: "QUERIES_INTAKE_SECRET", value, target: everywhere });
  note(`Set QUERIES_INTAKE_SECRET=${DRY ? "(generated on a real run)" : value} on the website too, so its forms reach Queries.`);
}
for (const key of [
  "RESEND_API_KEY",
  "MAIL_FROM",
  "ACCESS_BLOCKED_EMAILS",
  "ROLE_SWITCH_EMAILS",
  "DPDPA_GUEST_DAILY_LIMIT",
  "DPDPA_CLIENT_DAILY_LIMIT",
  "ALERT_WEBHOOK_URL",
  "UPTIME_TIMEZONE",
  "UPTIME_SAVE_MINUTES",
  "SUPER_EMAILS",
  "ADMIN_EMAILS",
  "STAFF_EMAIL_DOMAIN",
  "APP_URL",
  "DPDP_API_URL",
  "DPDP_API_AUTH_SECRET",
  "DPDP_STAFF_EMAIL_DOMAIN",
  "DPDP_REPORT_ORIGIN",
  "NEON_REALTIME_URL",
  "NEON_REALTIME_SECRET",
]) {
  if (env[key]) wanted.push({ key, value: env[key], target: everywhere });
}
if (!env.ADMIN_EMAILS && !existing.has("ADMIN_EMAILS")) note("ADMIN_EMAILS is not set. Set it to at least one address, or nobody can manage access.");
if (!env.SUPER_EMAILS && !existing.has("SUPER_EMAILS")) note("SUPER_EMAILS is not set. Set it to at least one address, or nobody has Settings.");
if (!env.RESEND_API_KEY && !existing.has("RESEND_API_KEY")) note("RESEND_API_KEY is not set yet. Nobody can sign in until it is.");
for (const entry of wanted) note(`${DRY ? "Would set" : "Setting"} ${entry.key} for ${entry.target.join(" and ")}.`);
for (const key of ["AUTH_SECRET", "CRON_SECRET"]) if (existing.has(key)) note(`Keeping the existing ${key}.`);
if (!DRY && project) {
  const saved = await vercel(
    "POST",
    `/v10/projects/${project.id}/env?upsert=true`,
    wanted.map((entry) => ({ ...entry, type: "encrypted" })),
  );
  if (!saved.ok) fail(`Could not save environment variables: ${explain(saved)}`);
}

// 5. Domain
step(`Domain ${DOMAIN}.`);
let domain = project ? (await vercel("GET", `/v9/projects/${project.id}/domains/${DOMAIN}`)).data : null;
if (domain?.name) {
  note("Already on the project.");
} else if (DRY) {
  note("Would add it to the project.");
} else if (project) {
  const added = await vercel("POST", `/v10/projects/${project.id}/domains`, { name: DOMAIN });
  if (!added.ok) fail(`Could not add the domain: ${explain(added)}`);
  domain = added.data;
  note("Added to the project.");
}
if (domain?.verified === false) {
  note("Vercel needs proof you own the domain. Add these DNS records:");
  for (const record of domain.verification ?? []) note(`  ${record.type}  ${record.domain}  ${record.value}`);
}
const config = (await vercel("GET", `/v6/domains/${DOMAIN}/config`)).data;
if (config && config.misconfigured === false) {
  note("DNS already points at Vercel.");
} else {
  const target =
    config?.recommendedCNAME?.find?.((entry) => entry.rank === 1)?.value ?? config?.recommendedCNAME?.[0]?.value ?? "cname.vercel-dns.com";
  note("Point the subdomain at Vercel with this DNS record at your DNS provider:");
  note(`  CNAME  ${DOMAIN.split(".")[0]}  ${String(target).replace(/\.$/, "")}`);
  note("Vercel issues the HTTPS certificate once the record resolves.");
}

// 6. Deploy
if (args.has("--deploy")) {
  step("Deploying to production.");
  if (DRY || !project) {
    note("Skipped in a dry run.");
  } else {
    const result = spawnSync("npx", ["--yes", "vercel@latest", "deploy", "--prod", "--yes", `--token=${env.VERCEL_TOKEN}`], {
      stdio: "inherit",
      env: { ...env, VERCEL_ORG_ID: env.VERCEL_TEAM_ID ?? me.data.user.id, VERCEL_PROJECT_ID: project.id },
    });
    if (result.status !== 0) fail("The deploy failed. The Vercel CLI output above says why.");
  }
}

step("Still to do by hand:");
note("Resend > Domains: verify pinebrooktechnologies.com so sign-in codes can be sent from it.");
note(`Then open https://${DOMAIN}/signin once DNS has propagated.`);
