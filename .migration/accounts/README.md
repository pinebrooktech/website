# PineBrook Accounts

Next.js (App Router) build of the PineBrook Accounts design, served at
`accounts.pinebrooktechnologies.com`. Sign-in is Google only, through Auth.js.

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
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google OAuth client |
| `AUTH_SECRET` | Session signing key (`npx auth secret`) |
| `ACCESS_ALLOWED_DOMAINS` | Email domains that enter without approval |
| `ACCESS_ALLOWED_EMAILS` | Individual addresses that enter without approval |
| `DATABASE_URL` | Neon Postgres, pooled connection string |
| `CRON_SECRET` | Bearer token the scheduler sends to `/api/cron/ping` |
| `ALERT_WEBHOOK_URL` | Optional. Gets a JSON POST when an incident opens or resolves |
| `UPTIME_TIMEZONE` | Optional. Display time zone, default `Asia/Kolkata` |

Google OAuth redirect URIs:

- `https://accounts.pinebrooktechnologies.com/api/auth/callback/google`
- `http://localhost:3000/api/auth/callback/google`

## Access

`proxy.ts` runs the check in `auth.ts` on every request:

- `/status` is public.
- Signed out: everything else goes to `/signin`.
- Signed in, on an allow list: the workspace.
- Signed in, not on an allow list: `/access` only.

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

## Deploy (Vercel)

1. Import the repository in Vercel. The Next.js preset needs no extra settings.
2. Add the Neon integration (or set `DATABASE_URL` by hand) and the other
   environment variables above to Production and Preview.
3. Add the domain `accounts.pinebrooktechnologies.com` and point a CNAME record
   for `accounts` at the target Vercel shows.

## Layout

- `app/tokens.css`: PineBrook design tokens. `data-theme="light"` or `"dark"` on a
  container picks the theme.
- `components/`: `Button`, `SectionHeading`, `Stat` from the design system, and the workspace `Sidebar`.
- `app/(workspace)/`: screens inside the sidebar shell.
- `app/(standalone)/`: sign-in, access check, public status page, customer portal.

Apart from Uptime and the status page, screen content is the sample data from the
design.
