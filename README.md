# PineBrook

One Next.js 16 app that serves two things from `pinebrooktechnologies.com`:

- **The website** (`src/app/(marketing)/`): static pages (`○`/`●` in the build output), same URLs as before.
- **The workspace** (`src/app/(app)/id/`): the signed-in app (sign-in with an emailed code, services, readiness, DPDPA scans, queries,
  workflow, uptime, people and access). It was PineBrook Accounts, a separate app on `accounts.*`/`id.*`; those hosts now redirect (308) to
  `https://pinebrooktechnologies.com/id/…`. How the workspace works is in [APP.md](APP.md).

There are two root layouts because their CSS cannot share one page: the marketing layout loads Tailwind (`src/index.css`), the app layout loads
plain CSS (`src/styles/app.css`). Both load `src/styles/tokens.css`. The marketing layout never calls `auth()`, `cookies()` or `headers()`, so its
pages stay static; the header learns whether someone is signed in from `GET /api/session/hint`. `src/proxy.ts` runs only for `/id/*` and the
signed-in APIs. The migration plan and its history are in [migration/](migration/PLAN.md).

## Run

```bash
cp .env.example .env.local     # fill in at least DATABASE_URL, AUTH_SECRET, ADMIN_EMAILS, SUPER_EMAILS
npm ci
npm run dev                    # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server (`next start`) |
| `npm run typecheck` | `tsc --noEmit` (there is no `next lint` in Next 16) |
| `npm run e2e` | End-to-end suite against the built app and a local Postgres (see below) |
| `npm run check:brotli -- <url>` | Shows what a deployment sends (Brotli or gzip) |

Without `DATABASE_URL` the website still renders; forms and the workspace need it. Without `RESEND_API_KEY`, development prints sign-in codes to
the server log.

## Environment

Names only here; `.env.example` has a comment for each. On Vercel every variable is set once, with the same value in Production and Preview.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `AUTH_SECRET` | required | Session signing key. Changing it signs everyone out |
| `DATABASE_URL` | required | Neon Postgres, pooled connection string. Tables are created on first use. The website forms save here |
| `RESEND_API_KEY`, `MAIL_FROM` | required | Sends sign-in codes |
| `SUPER_EMAILS`, `ADMIN_EMAILS` | required | Always super / always admin |
| `CRON_SECRET` | required | Bearer token the Neon uptime function sends to `/api/cron/ping` |
| `DPDP_API_URL`, `DPDP_API_AUTH_SECRET` | for scans | The DPDPA scanner API |
| `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET` | optional | Live workflow board (it polls without them) |
| `ROLE_SWITCH_EMAILS`, `STAFF_EMAIL_DOMAIN`, `ACCESS_BLOCKED_EMAILS` | optional | Access rules |
| `DPDP_STAFF_EMAIL_DOMAIN`, `DPDP_REPORT_ORIGIN`, `DPDPA_GUEST_FREE_SCANS`, `DPDPA_CLIENT_DAILY_LIMIT` | optional | Scanner settings |
| `ALERT_WEBHOOK_URL`, `UPTIME_TIMEZONE`, `UPTIME_SAVE_MINUTES` | optional | Uptime monitor |
| `APP_URL` | Neon function only | `https://pinebrooktechnologies.com`; read by `neon deploy`, not by the app |

Not set by hand: `VERCEL_*`, `NODE_ENV`, `NEXT_PUBLIC_BUILD_ID` (derived at build), `E2E_*`, `RESEND_API_URL` and `UPTIME_ALLOW_PRIVATE` (tests only).
The old `QUERIES_INTAKE_SECRET`, `ACCOUNTS_QUERIES_URL` and `GOOGLE_SHEETS_*` are no longer read by the code.

## Forms

Every form on the site (contact, the enquiry modal, solution cards, DPDPA guide requests, call requests from the readiness check) posts JSON to
`/api/inquire`. The route (`src/app/api/inquire/route.ts`) checks the fields and the consent box and saves the enquiry in the `queries` table,
where the team reads it under Queries. Nothing else receives it: no spreadsheet, email service or other third party. It answers
`{success, ref, track}`. The visitor's browser keeps `ref` and `track` and reads the request's status and the team's reply from
`/api/inquire-status`. Each visitor may post ten times a minute: the limiter keeps a salted hash of the address in memory for a minute and
stores no IP (`src/lib/ratelimit.ts`). Website enquiries are deleted 90 days after they arrive, as the privacy notice promises.

## Third parties

None receive visitor data. There is no analytics, Speed Insights, embedded map or calendar widget; "Get directions" is a plain link. Fonts are
bundled at build time by `next/font`.

## Tests and CI

```bash
npm run build
E2E_DATABASE_URL=postgres://postgres:postgres@localhost:5432/accounts_e2e npm run e2e
```

The e2e run drops the app's tables in that database, so it refuses any host but localhost unless `E2E_ALLOW_REMOTE_DB=1`. It needs Playwright's
Chromium (`npx playwright install chromium`).

`.github/workflows/ci.yml` (workflow `CI`, job `ci`, which `auto-merge.yml` waits for) runs on pull requests and on pushes to `master` and the
migration branch: Postgres 17, `npm ci`, `tsc`, build, a check that every marketing route is static (`scripts/check-static.mjs`), then e2e.

## Deploy

`.github/workflows/vercel-deploy.yml` deploys with the Vercel CLI using `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. It runs only after
CI succeeds on a push: `master` goes to production, the migration branch to a preview. A manual `workflow_dispatch` (also used by
`auto-merge.yml` after it merges) picks the target; production only from `master`. Vercel's own git deploys are off (`vercel.json`). Functions run
in `sin1`, next to the Neon database (`aws-ap-southeast-1`). `token-health.yml` checks the tokens daily.

Neon: `src/neon.ts` declares the realtime origins and the uptime function (`src/functions/uptime.ts`, every five minutes, calls `/api/cron/ping`).
Set the function's `APP_URL` to the apex before the old hosts start redirecting, because a redirect drops the bearer header.

## Docs

- [APP.md](APP.md): the workspace (sign-in, access, audit log, flushing logs, workflow, uptime, scanner, queries, …).
- [migration/PLAN.md](migration/PLAN.md): the merge of the two apps, decisions and the cutover runbook.
