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

Google OAuth redirect URIs:

- `https://accounts.pinebrooktechnologies.com/api/auth/callback/google`
- `http://localhost:3000/api/auth/callback/google`

## Access

`proxy.ts` runs the check in `auth.ts` on every request:

- `/status` is public.
- Signed out: everything else goes to `/signin`.
- Signed in, on an allow list: the workspace.
- Signed in, not on an allow list: `/access` only.

## Deploy (Vercel)

1. Import the repository in Vercel. The Next.js preset needs no extra settings.
2. Add the environment variables above to Production and Preview.
3. Add the domain `accounts.pinebrooktechnologies.com` and point a CNAME record
   for `accounts` at the target Vercel shows.

## Layout

- `app/tokens.css`: PineBrook design tokens. `data-theme="light"` or `"dark"` on a
  container picks the theme.
- `components/`: `Button`, `SectionHeading`, `Stat` from the design system, and the workspace `Sidebar`.
- `app/(workspace)/`: screens inside the sidebar shell.
- `app/(standalone)/`: sign-in, access check, public status page, customer portal.

Screen content is the sample data from the design. Nothing is stored yet.
