# PineBrook Accounts

Next.js (App Router) build of the PineBrook Accounts design, served at
`accounts.pinebrooktechnologies.com`. Sign-in is a six-digit code emailed through Resend, handled by Auth.js.

## Run

```bash
cp .env.example .env.local
```

```bash
npm install
```

```bash
npm run dev
```

## Environment

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key that sends sign-in codes |
| `MAIL_FROM` | Sender, on a domain verified in Resend |
| `AUTH_SECRET` | Session signing key (`npx auth secret`). Changing it signs everyone out |
| `ACCESS_BLOCKED_EMAILS` | Addresses locked out at once, whatever their domain |
| `ACCESS_ALLOWED_DOMAINS` | Other email domains that enter without approval |
| `ACCESS_ALLOWED_EMAILS` | Individual addresses that enter without approval |
| `DATABASE_URL` | Neon Postgres, pooled connection string |
| `CRON_SECRET` | Bearer token the scheduler sends to `/api/cron/ping` |
| `ALERT_WEBHOOK_URL` | Optional. Gets a JSON POST when an incident opens or resolves |
| `UPTIME_TIMEZONE` | Optional. Display time zone, default `Asia/Kolkata` |

## Sign-in

- **Emailed code, the only method:** a six-digit code sent to the address (`lib/signin.ts`). It works
  once, for 10 minutes and 5 tries. Codes only go to addresses that would be let in,
  and the form answers the same either way. Needs `RESEND_API_KEY` and a sending
  domain verified in Resend for `MAIL_FROM`. Without the key, production says sign-in is
  not set up, and development prints codes to the server log.
- **Sessions** last 400 days, the most a browser keeps a cookie. They end at sign-out,
  when `AUTH_SECRET` changes, or at once for an address in `ACCESS_BLOCKED_EMAILS`.

Sign-in help goes to it@pinebrooktechnologies.com.

## Access

`proxy.ts` runs the check in `auth.ts` on every request:

- `/status` is public.
- Signed out: everything else goes to `/signin`.
- Signed in as a `pinebrooktechnologies.com` address, or one on an allow list: the workspace.
- Codes are only sent to those addresses, so nobody else can sign in.

## Delivery workflow

`/workflow` is a shared board with Backlog, To Do, In Progress and Done columns. Only
`pinebrooktechnologies.com` accounts can see or change it, including anyone added
through `ACCESS_ALLOWED_EMAILS` from another domain.

- **Cards:** title, description, assignees, author and an optional source link. New
  and imported cards land at the end of To Do. The signed-in person is the author.
- **Moving:** drag between and within columns, or use "Move to" in the card panel,
  which works on touch screens and from the keyboard.
- **Import:** paste rows from Excel (tab separated) or CSV, or bare GitHub issue and
  project links, one per line. Columns are Title, Description, Assignees, Link; a
  header row starting "Title" is skipped. Up to 500 rows at a time.
- **Done:** cards finished more than 30 days ago drop off the board. They stay in the
  `workflow_cards` table.
- **Sharing:** the board picks up other people's changes every 15 seconds and when the
  tab regains focus.

## Uptime monitor

Monitors are HTTP or HTTPS URLs, added on `/uptime`. Each has a method, an expected
status (any 2xx or 3xx by default), an optional keyword the body must contain, a
timeout and a slow threshold.

- **Schedule:** `vercel.json` has Vercel Cron call `GET /api/cron/ping` every 5
  minutes. Any scheduler that sends `Authorization: Bearer $CRON_SECRET` works.
  Vercel Hobby only allows daily cron jobs, so this schedule needs Pro.
- **States:** a check is up, slow (passed but over the slow threshold) or down. Two
  non-up checks in a row mark the monitor degraded or down and open an incident.
  The next passing check resolves it.
- **Storage:** Neon Postgres, in the `uptime_*` tables (`lib/uptime/db.ts`). Raw
  checks are kept 7 days, daily totals 90 days.
- **Status page:** `/status` is public and lists monitors marked "Show on the public
  status page", their open incidents and past incidents.
- **Targets:** private, loopback and link-local addresses are refused, including
  after redirects. `UPTIME_ALLOW_PRIVATE=1` lifts that for local development.

## Branches and releases

Work happens on the dev branch. `main` is production: Vercel deploys only `main`
(`git.deploymentEnabled` in `vercel.json`), so pushes to any other branch build
nothing. To release, open a pull request from dev into `main` and merge it once CI
passes. In the Vercel project, set the production branch to `main`.

## Deploy (Vercel and Neon)

`scripts/provision.mjs` sets up production in one go: a Neon database (or the
`DATABASE_URL` you give it), the Vercel project linked to this repository, its
environment variables, and the `accounts.pinebrooktechnologies.com` domain. It is
safe to run again: it reuses what exists and never rotates `AUTH_SECRET` or
`CRON_SECRET`, which would sign everyone out.

1. Verify `pinebrooktechnologies.com` as a sending domain in Resend and create an API key.
2. Check the plan without changing anything:

   ```bash
   VERCEL_TOKEN=… NEON_API_KEY=… node scripts/provision.mjs --dry-run
   ```

3. Run it and deploy:

   ```bash
   VERCEL_TOKEN=… NEON_API_KEY=… RESEND_API_KEY=… node scripts/provision.mjs --deploy
   ```

4. Add the CNAME record the script prints at your DNS provider. Vercel issues the
   certificate once it resolves.

Optional inputs: `VERCEL_TEAM_ID` for a team account, `NEON_ORG_ID` if your Neon
account belongs to an organisation, `DATABASE_URL` instead of `NEON_API_KEY`, and
`ALERT_WEBHOOK_URL`, `UPTIME_TIMEZONE`, `ACCESS_ALLOWED_EMAILS` to pass through.

Functions run in Singapore (`sin1` in `vercel.json`) and the Neon database is
created in `aws-ap-southeast-1` next to them. Set `NEON_REGION` and change
`vercel.json` together if you move them.

The 5-minute uptime schedule in `vercel.json` needs a Vercel Pro plan. On Hobby,
change it to a daily schedule or call `/api/cron/ping` from another scheduler.

## Neon

`neon.ts` declares the Neon services. The project link is in `.neon` (not committed).

- **Postgres:** `DATABASE_URL` is the pooled connection string. The app uses
  node-postgres with `attachDatabasePool` from `@vercel/functions` (`lib/db.ts`).
- **Realtime:** the workflow board subscribes to a sealed live query of
  `workflow_cards` (`lib/workflow/live.ts`, `app/(workspace)/workflow/LiveBoard.tsx`),
  renewed every minute through `/api/workflow/live`. Without `NEON_REALTIME_URL` and
  `NEON_REALTIME_SECRET`, or whenever the subscription is not live, it polls instead.
  Browser origins allowed to subscribe are listed in `neon.ts`.
- **Functions:** `functions/uptime.ts` runs on a Neon schedule trigger every five
  minutes and calls `/api/cron/ping`. It needs `APP_URL` and `CRON_SECRET`.

```bash
neon deploy --env .env.local
```

`neon dev` serves the function locally on port 8787.

## Tests

`npm run e2e` runs the built app end to end against a real Postgres: sign-in with
codes caught at a stand-in Resend endpoint (`RESEND_API_URL`), the access rules, the dashboard, the workflow board, the
uptime cron and incidents, the status page, phone widths and sign-out.

```bash
npm run build
```

```bash
E2E_DATABASE_URL=postgres://postgres:postgres@localhost:5432/accounts_e2e npm run e2e
```

The run drops the app's tables in that database first, so it refuses any host other
than localhost unless `E2E_ALLOW_REMOTE_DB=1`. GitHub Actions runs type checks, the
build and this suite on every push (`.github/workflows/ci.yml`).

## Claude Code

- `.claude/skills/unslop`: the [unslop](https://github.com/heydamir/unslop) skill by
  Damir Sokolovsky (CC BY 4.0). Run `/unslop` on a screen.
- `.claude/settings.json` registers the [impeccable](https://github.com/pbakaus/impeccable)
  marketplace and enables its plugin. Claude Code offers to install it when you trust
  this folder. Its hooks run a launcher at session start, after each edit and at the
  end of each turn; the first run downloads its engine binary from GitHub.

## Layout

- `app/tokens.css`: PineBrook design tokens. `data-theme="light"` or `"dark"` on a
  container picks the theme.
- `components/`: `Button`, `SectionHeading`, `Stat` from the design system, shared panel styles in `parts.tsx`, and the workspace `Sidebar`.
- `app/(workspace)/`: screens inside the sidebar shell.
- `app/(standalone)/`: sign-in, access check, public status page, customer portal.

Home, Workflow, Uptime and the status page show live data. The other screens still
show the design's sample data.
