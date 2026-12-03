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
| `SUPER_EMAILS` | Addresses that are always super: the first super, who then makes others in People and access. Set at least one, or nobody has Settings. Take an address out and it stops being super (it stays an admin) |
| `ADMIN_EMAILS` | Addresses that are always admins. Set at least one |
| `ACCESS_BLOCKED_EMAILS` | Addresses locked out at once, whatever their role |
| `ROLE_SWITCH_EMAILS` | Optional. Addresses that may switch their own role from the sidebar, to any role below super. Nobody by default |
| `STAFF_EMAIL_DOMAIN` | Optional. The domain of PineBrook's own people, whom an admin adds before they can sign in. Default `pinebrooktechnologies.com`. Separate from `DPDP_STAFF_EMAIL_DOMAIN`, which is the scanner's |
| `DATABASE_URL` | Neon Postgres, pooled connection string |
| `DPDP_API_URL` | For the DPDPA scanner. The hosted DPDPA scanner API, e.g. `https://dpdp-api.onrender.com`, no trailing slash |
| `DPDP_API_AUTH_SECRET` | For the DPDPA scanner. 32+ characters, the same value as `DPDP_API_AUTH_SECRET` on the scanner API |
| `DPDP_REPORT_ORIGIN` | Optional. The scanner web app's origin, e.g. `https://dpdpa-scanner.vercel.app`. The scanner builds the customer report PDF by opening that app's `/report/<scan>` page, so the PDF button needs it unless the scanner API's own frontend URL already points there |
| `DPDP_STAFF_EMAIL_DOMAIN` | Optional. Default `pinebrooktechnologies.com`; must match the scanner API's |
| `DPDPA_GUEST_FREE_SCANS` | Optional. Website scans a guest may run in all, for good, default `3`. Guests see the score and each area, never the findings. `0` turns them off |
| `QUERIES_INTAKE_SECRET` | 24+ characters. The website's server sends it as a bearer token to `POST /api/queries`. Unset, the website cannot send forms |
| `CRON_SECRET` | Bearer token the scheduler sends to `/api/cron/ping` |
| `ALERT_WEBHOOK_URL` | Optional. Gets a JSON POST when an incident opens or resolves |
| `UPTIME_TIMEZONE` | Optional. Display time zone, default `Asia/Kolkata` |
| `UPTIME_SAVE_MINUTES` | Optional. How long routine check results are held before they are saved, default `360`. `0` saves every run and keeps the database awake |

## Sign-in

- **Emailed code, the only method:** a six-digit code sent to the address (`lib/signin.ts`) in an email titled
  "PineBrook Accounts sign-in code" (the code is in the body, never the subject), entered in six boxes that take typing or a paste. It works
  once, for 10 minutes and 5 tries. Anyone outside PineBrook may sign in; suspended and blocked
  addresses get no code, and the form answers the same either way. An address on the staff domain
  (`pinebrooktechnologies.com`, or `STAFF_EMAIL_DOMAIN`) that no admin has added (and is not in `SUPER_EMAILS` or `ADMIN_EMAILS`) gets no code: the form says
  there is no account for it and empties the box. Capitals do not matter. Addresses in
  `ROLE_SWITCH_EMAILS` are the exception and sign in without being added. Needs `RESEND_API_KEY` and a sending
  domain verified in Resend for `MAIL_FROM`. Without the key, production says sign-in is
  not set up, and development prints codes to the server log.
- **The email** (`lib/signin-email.ts`) is plain text and HTML. The HTML shows the code in six boxes, drawn from adjacent inline
  elements with nothing between them, so the text of the boxes is the whole code ("482913", not "4 8 2 9 1 3"). The plain-text part is the
  sentence "Your PineBrook Accounts sign-in code is 482913", and the same sentence is the hidden preheader. That is what Gmail's "Copy code"
  button and the phones' code suggestions read. Google does not publish how they decide, so the email keeps the code in the body as text, in
  the sentence it has always used, and the boxes do not split it. It fetches nothing when opened: no images, fonts or tracking. To see the
  button, send a code to a Gmail address and look in Gmail's mobile app.
- **Sessions** last 400 days, the most a browser keeps a cookie. They end at sign-out,
  when `AUTH_SECRET` changes, or at once when an admin suspends the person or the address is in
  `ACCESS_BLOCKED_EMAILS`.

Sign-in help goes to it@pinebrooktechnologies.com.

## Access (IAM)

Roles live in the `iam_users` table and are checked on every page and server action
(`lib/access.ts` for what each role may do, `lib/session.ts` for the checks), so a change
applies on the person's next click. `proxy.ts` only decides signed in or not: every page,
`/status` included, needs a session.

| Role | Sees and does |
| --- | --- |
| Guest (default) | Home, the Services hub, the Readiness check (no limit; the state of each area) and three free website scans (a partial report: the score and each area, no findings, plan, evidence or downloads). **Get Full Access** sends a request to Queries; an admin then makes them a client in People and access |
| Client | Home (one screen of cards, empty ones left out), their organisation, Service status, the Services hub, Readiness, and the DPDPA scanner: scans and full reports, of their own organisation's history only |
| Employee | Workflow, Uptime, Organisations, Queries (where readiness checks arrive), Readiness, Data, Service status and the DPDPA scanner with every scan. Adds, edits and archives; never deletes |
| Admin | Everything employees do, plus deleting, People and access, and the Audit log |
| Super | Everything admins do, plus Settings, where modules are turned on and off. The first super is an address in `SUPER_EMAILS`; after that only a super makes a super |

- **Archive, then delete:** the team (employees and admins) archives workflow cards,
  uptime monitors and organisations, and can restore them. Only admins delete, and only
  deleting is permanent. Archived cards are listed at `/workflow/archived`; archived
  monitors and organisations at the bottom of their pages. An archived monitor is not
  checked and leaves the status page. An archived organisation keeps its clients, but new
  sign-ins from its domain start as guests.
- **Starting role:** `SUPER_EMAILS` are supers, `ADMIN_EMAILS` are admins, addresses on an organisation's email
  domain start as its clients, and everyone else outside PineBrook starts as a guest.
  Staff-domain addresses do not join on their own: an admin adds each one
  in People and access, with its role, before that person can sign in.
- **Role switch:** off for everyone unless `ROLE_SWITCH_EMAILS` lists an address. Those people get Guest, Client, Employee and Admin
  buttons at the top of the sidebar. One click changes their real role, so every screen
  and action behaves as it does for that role, and each switch is in the audit log. It
  makes them an admin whenever they choose, so keep the list short. It never reaches Super: the action refuses it, and logs the
  attempt, whatever the form says, and a super gets no buttons, since a super who stepped down could not step back up.
  `ADMIN_EMAILS` does not pin the role of someone on it; `SUPER_EMAILS` does.
- **Sidebar:** exactly one screen tall on wide screens and fixed in place while the page scrolls. It never
  scrolls or overflows itself: the header and the account footer stay put, and only the menu between them
  scrolls, with its scrollbar hidden. The toggle in its header collapses it to an icon rail and back, and the
  choice is remembered in the browser. While it is collapsed, resting the pointer on it, or tabbing into it,
  opens it over the page. On phones it folds behind a Menu button.
- **Sign Out** is at the foot of the sidebar on every screen, and on the account page.
- **People and access** (`/members`, admins): change roles and organisations, suspend,
  reinstate, remove, or add someone with a role before they first sign in. Admins and supers cannot
  demote or suspend themselves, `SUPER_EMAILS` and `ADMIN_EMAILS` accounts cannot be changed from the app,
  and the last admin and the last super cannot be removed. Super is not on an admin's role menus: only a super makes a super, or
  changes, suspends or removes one, and a doctored form from an admin is refused and logged.
- **Organisations** (`/organisations`): adding one with an email domain turns guests
  already signed in from that domain into its clients. Deleting one makes its clients
  guests again.

## Audit log

`/audit` (admins) lists every sign-in, sign-out, refused code, account creation, role,
organisation and suspension change, workflow and uptime change, database opened or queried in Data, and every refused page or
action, with the person, their role at the time, the target and the details. IP addresses
are not recorded. Filter by kind or by email, page back through older entries, or download the
filtered list as CSV (`/api/audit/export`, which is itself logged). Entries live in the
`audit_log` table and are kept 400 days. [Flushing the logs](#flushing-the-logs) empties it, and says so there.

## Flushing the logs

`scripts/flush-logs.mjs` empties the database's logs: the audit log (`audit_log`) and the raw uptime check results (`uptime_checks`).
Nothing else goes: people, organisations, cards, queries, scans, monitors, incidents, daily uptime totals, settings and sign-in codes are
left alone. It runs against whichever database `DATABASE_URL` points at, so it can run from a laptop against production. Without
`--confirm` it only counts and changes nothing, and prints the exact `--confirm` to use. With `--confirm=<database>@<host>` it flushes in
one transaction and leaves a single audit entry, `system.logs_flushed`, with what was removed, so an empty audit log is never silent. The
host is part of it because Neon calls the database the same on every branch, so the name alone would not tell production from a copy.
Nothing undoes a flush but a restore from a backup.

```bash
node --env-file=.env.local scripts/flush-logs.mjs
```

```bash
node --env-file=.env.local scripts/flush-logs.mjs --confirm=<database>@<host>
```

## Delivery workflow

`/workflow` is a shared board with Backlog, To Do, In Progress and Done columns. Only
employees and admins can see or change it.

- **Cards:** title, description, assignees, author and an optional source link, all
  editable from the card panel. New
  and imported cards land at the end of To Do. The signed-in person is the author.
- **Moving:** drag between and within columns, or use "Move to" in the card panel,
  which works on touch screens and from the keyboard.
- **Import:** paste rows from Excel (tab separated) or CSV, or bare GitHub issue and
  project links, one per line. Columns are Title, Description, Assignees, Link; a
  header row starting "Title" is skipped. Up to 500 rows at a time.
- **Done:** cards finished more than 30 days ago drop off the board. They stay in the
  `workflow_cards` table.
- **Archive and delete:** anyone on the team archives a card from its panel and restores
  it from Archived. Only admins delete.
- **Sharing:** the board picks up other people's changes every 15 seconds and when the
  tab regains focus.

## Settings and modules

`/settings` belongs to the Super role: `settings` in `lib/access.ts` lists no other. It is in nobody else's menu, and to everyone
else the address is simply not found: the same 404, title and page that any address matching nothing gets inside the app
(`app/(workspace)/[...missing]`), with the attempt in the audit log.
(Admins can still read about it: the Roles list in People and access, and the audit log's module changes.) No address is written into the
code. The first super comes from `SUPER_EMAILS`: they sign in without being added and cannot be changed, suspended or removed from the
app. They are stored as an admin, so taking the address out of the variable takes super away. Supers then make more in People and
access, and those are stored as super. (Once this version has run against the database, `update iam_users set role = 'super' where
email = '…'` makes one too.) A super is an admin who also has Settings, so supers follow admins in the module ticks below.

Each module (Workflow, Uptime, Organisations, Data view, Readiness, DPDPA scanner, Services, Queries, Service status)
has an on/off switch and a tick per role. A module only narrows what a role may do: unticking
Guests on a module removes it from guests, but ticking a role can never
give it more than the table above. Home, your account, People and access, the Audit log and
Settings are always on, and so is Readiness: it cannot be switched off or narrowed, and any saved setting for it is ignored. Switches live in the `app_modules` table (`lib/modules.ts`), are checked
with the role on every page, action and download (`can` in `lib/access.ts`, `allows` in
`lib/session.ts`), apply on each person's next click, and each change is in the audit log. A page
whose module is off says so instead of "your role does not include this screen". Uptime's
scheduled checks keep running while its module is off.

## Readiness

`/readiness` is the DPDPA readiness check, a service of its own: every role (guests, clients, employees, admins) answers a questionnaire and
get a preview by area. It never scans a website; the website scan is the DPDPA scanner, below.

- **The form** is the assessment on
  [pinebrooktechnologies.com/dpdpa/readiness](https://pinebrooktechnologies.com/dpdpa/readiness):
  website, organisation, sector, how many people's data they hold, whether they serve children,
  then 21 questions across the ten areas (Yes, Partly, No or Not sure). Children's data is asked only of
  those who serve children (`lib/services/catalogue.ts`, `lib/dpdpa/readiness.ts`).
- **There is no limit on checks.** What differs is the detail, by role (`readinessLevel` in `lib/dpdpa/readiness.ts`):
  a guest sees the state of each area, "In place" to "Needs work", and **Get Full Access**; a client sees the score out of 100 and
  what to fix in each area, and **Connect**; the team sees the full audit, every answer with its points and each area's weight in the score.
  Their earlier checks are listed. Never a control name, a finding, a report or a download.
- **Connect** (clients) is the call to action under the result. One click sends the check, with its result by area, to
  [Queries](#queries); the button becomes the request's status and the team's reply. The whole form, each answer
  beside its question, reaches Queries when the check is made, so the team reads it there.
- **Usage** is counted for clients: scans their organisation ran and checks they made this month, shown on Home, for usage-based billing.
- Checks made before readiness and the scanner were separated were also scanned; they keep their results.
  `/dpdpa?check=…` links from those days lead to `/readiness`.

## DPDPA scanner

`/dpdpa` is the website scanner: it checks a site against the DPDP Act, 2023 and DPDP Rules, 2025 through the
scanner in [pinebrooktech/DPDPA-scanner](https://github.com/pinebrooktech/DPDPA-scanner). Its
Python API (Playwright and Chromium) runs on its own host; Vercel cannot run it. Only this server
calls it (`lib/dpdpa/client.ts`), with a two-minute HS256 token signed with
`DPDP_API_AUTH_SECRET`, so browsers never see the API or the secret. Guests do not have it.

Every scan started from Accounts is a row in `dpdpa_runs` (`lib/dpdpa/runs.ts`): who ran it, their
role, the organisation it is for, and, once it finishes, its score and counts. That table decides
whose history a scan belongs to; the scanner keeps the reports.

- **Clients (own history):** New Scan for any site they are authorised to assess,
  with no limit. Their history is their organisation's scans,
  including ones the team ran for it, and any they ran themselves. Full reports, with fixes,
  evidence, trackers, Download JSON, Gap Report (PDF) and Print Results. Another organisation's scan reads as
  missing, and its downloads answer 403.
- **Employees and admins (all history):** every scan started in Accounts with who ran
  it, their role, the organisation and the result, filtered by organisation, result or website;
  monthly counts; and every report the scanner holds, including scans started outside Accounts.
  They scan for any organisation, with no limit.
- **The results page** (`/dpdpa/scans/<id>`) is laid out like the scanner's own results page, and prints the
  same way: the site and when it was scanned; a score ring with one segment per requirement; the verdict and
  four numbers (Action required, Needs your confirmation, Met, Days left to 13 May 2027); the
  domain-by-domain scorecard with every requirement and its result; what a first-time visitor saw on
  each of the three visits; the change since the last scan of the site, with the scores it has had; the action
  plan (Action required, Needs your confirmation, Met), each with what was found, what to do, why it
  matters and the law; and what the assessment covers (`lib/dpdpa/report.ts`, `app/(workspace)/dpdpa/scans/[id]/`).
  "Not evident on website" is a control the scan tried and could not see; "Needs your confirmation" depends on
  internal processes. Neither is scored. On screen, each plan item also opens its evidence, screenshots and the
  text of the Act or Rules behind it (`/api/law`), and a closing section lists the trackers of each visit and
  every third party the site sent data to. None of that, nor the buttons, prints.
- **Print Results** prints the page as it is. **Gap Report (PDF)** is the scanner's own customer report, the
  "DPDPA Compliance Gap Assessment Report" with its brief summary, remediation plan with sample wording and
  roadmap (made by the scanner, needs `DPDP_REPORT_ORIGIN`). **What We Check** (`/dpdpa/law`) lists every control
  and its law. Not ported: the scanner app's request-level evidence viewer.
- Starting, cancelling, readiness checks, help requests, viewing and downloading are in the audit log.

## Services hub and Home

`/services` is PineBrook's ten services (the website's nine solution cards plus DPDPA compliance,
copied from [pinebrooktech/website](https://github.com/pinebrooktech/website) into
`lib/services/catalogue.ts`; update it when the website changes), each with how it is solved and a
**Request** button that opens the form with that service chosen; **Share a Requirement** is for
anything else. Below are the person's own requests with their status (New, In progress, Answered,
Closed), the team's reply and a link to the check or report a request is about. Guest and client screens say
as little as they can: a title, the controls, and the answer. Requests are limited
to ten a day per person and land in Queries.

Home previews each role's own work instead of listing services: guests and clients see their latest
requests, their readiness checks (and, for clients, DPDPA scans) and four services; the team sees its cards, open queries, recent
DPDPA scans and the usual monitors. Old `/home?connect=` links lead to the hub.

## Queries

`/queries` (employees and admins) is where every form lands, instead of a spreadsheet: Connect and
Share a Requirement on Home, every DPDPA readiness form (website, organisation, sector, size and
each answer next to its question), and the website's forms. The whole submission is kept in the
`queries` table (`lib/queries.ts`) and is sent nowhere else: no email, webhook or third-party service.

- **Working on them:** filter by status (Open is New and In progress) or source, search any field or
  a reference like `Q-0012`, open the full submission, set the status, an owner and team notes. The
  page refreshes itself every 20 seconds, and the team's Home lists new queries under Needs attention.
- **Replies:** the team writes a reply in Queries; the requester reads it with the status on the screen
  they asked from, in the Services hub, and (website visitors) on the website. Team notes stay private.
- **One-click help:** Connect on a readiness preview and Ask PineBrook to Help on a report each send a
  help request to Queries with the results attached (the preview's areas, or the score and every control
  needing action). The record is the same one the readiness form made, now marked "Help requested". The
  button becomes the request's status and reply.
- **Archive, then delete:** the team archives and restores; only admins delete.
- **From the website:** its server (never the browser) posts each form to `POST /api/queries` with
  `Authorization: Bearer $QUERIES_INTAKE_SECRET`, as JSON or form fields, up to 64 KB. `name`,
  `email`, `organisation` (or `company`), `phone`, `topic` (or `subject`, `service`) and `message`
  fill the columns; `form` names the form; every field is kept. It needs an email or a phone, and
  answers `201 {"ok": true, "ref": "Q-0012", "track": "…"}`. `form: "readiness-booking"` marks it as a help
  request. The visitor follows it with the reference and `track` token: the website's server calls
  `GET /api/queries/status?ref=…&track=…` with the same bearer secret and gets the status and the team's
  reply, nothing else. The token is never shown to the team.
- **Retention:** website enquiries are deleted 90 days after they arrive, as the website's privacy
  notice promises: whenever one arrives or someone opens Queries (at most hourly), and once a day from
  the cron at 21:00 UTC. Each deletion is in the audit log as `queries.expired`. Requests from Home and
  readiness forms are kept until the team deletes them.
- **The website** ([pinebrooktech/website](https://github.com/pinebrooktech/website)) sends every form
  through its own `/api/inquire`: contact, the enquiry modal, solution cards, DPDPA guide requests,
  and call requests from its readiness check with the answers and scores.
- Sending, receiving, every change, archive and delete are in the audit log, by reference, not content.

## Uptime monitor

Monitors are HTTP or HTTPS URLs, added on `/uptime`. Each has a method, an expected
status (any 2xx or 3xx by default), an optional keyword the body must contain, a
timeout and a slow threshold.

- **Schedule:** the Neon function in `functions/uptime.ts` calls `GET /api/cron/ping`
  every 5 minutes (see Neon below). Any scheduler that sends
  `Authorization: Bearer $CRON_SECRET` works. Until one runs, checks only happen when a
  monitor is added or someone clicks Check Now.
- **A sleeping database:** Neon suspends a database nobody has talked to for five minutes,
  and a run that read and wrote every five minutes kept it awake all day. Scheduled runs now
  work from a plan held in Vercel's Runtime Cache (`lib/uptime/quiet.ts`) and hold routine
  results there. They reach Postgres only when a monitor changes state, an incident opens
  or resolves, a monitor is added or changed, someone opens Home, Uptime or Service status
  (the held results are saved first, so pages are as fresh as the last run), or the held
  results are `UPTIME_SAVE_MINUTES` old. If the cache loses its entries, the next run
  reads the database as before; lost held results only thin out the response chart.
- **Monitored services:** a check is a real request. If the URL renders a page or calls a
  health route that queries a database, every check wakes that service's database too.
  Point monitors at a route that answers without a query.
- **States:** a check is up, slow (passed but over the slow threshold) or down. Two
  non-up checks in a row mark the monitor degraded or down and open an incident.
  The next passing check resolves it.
- **Storage:** Neon Postgres, in the `uptime_*` tables (`lib/uptime/db.ts`). Raw
  checks are kept 7 days, daily totals 90 days.
- **Service status:** `/status`, inside the workspace, is for clients and the team. It
  lists monitors marked "Show to clients on the service status page", their open
  incidents and past incidents. Guests and signed-out visitors do not see it.
- **Targets:** private, loopback and link-local addresses are refused, including
  after redirects. `UPTIME_ALLOW_PRIVATE=1` lifts that for local development.

## Data

`/data` (employees and admins) opens a Postgres database or a CSV to look through.

- **Database link:** paste `postgresql://user:password@host/database` (Neon links work).
  The tables and views that user can read are listed with their approximate row counts.
  A table is read 50 rows at a time; search matches any column and sorting is by any
  column, both done in the database over the whole table. The Query tab runs one reading
  statement and shows up to 1,000 rows. Click a row for the whole record.
- **CSV:** paste rows copied from a spreadsheet or choose a file up to 30 MB (comma, tab
  or semicolon separated, column names on the first line). It is read in the browser and
  never uploaded. Search, sort and paging work the same way.
- **Download:** the page or result on screen, as CSV.
- **Read only:** every request opens its own connection, runs inside a read-only
  transaction with a 20 second limit, and closes it (`lib/data/postgres.ts`). The link is
  never stored: it lives in the browser tab and travels with each request. Private and
  local addresses are refused unless `UPTIME_ALLOW_PRIVATE=1`. Opening a database and
  running a query are in the audit log with the host and database name, never the
  password. A read-only database user is still the safest thing to paste.

## Updates

Every deployment has its own build id (`NEXT_PUBLIC_BUILD_ID`, from `VERCEL_DEPLOYMENT_ID`, set in
`next.config.ts`; `local` off Vercel). `/api/version` reports the build being served, without a session.
A tab left open on an older build asks it when the tab comes back into view and every five minutes, and
shows a toast at the top of the screen, "Refresh for latest update", with a Refresh button and a
dismiss. A failed check says nothing.

## Look

The design is 60% liquid glass, 30% slate and 10% neumorphism, from `app/tokens.css` and `app/globals.css`.

- **Glass (60%)** is every surface that holds content: cards, panels, tables, toasts, the sidebar and the sign-in card.
  Translucent, blurred and lit at the edge. A glass fill is `--surface-raised`; its edge is `--shadow-glass` and its blur `--glass-filter`.
- **Slate (30%)** is the colour under it: `--slate-50` to `--slate-950`, the backdrop the glass blurs (`body::before`), text, rules and the sidebar.
- **Neumorphism (10%)** is for controls only: buttons, fields, switches, choice buttons and the sidebar toggle. `--neu-fill` with
  `--neu-raised-sm` is a key that presses in; `--field` with `--neu-inset` is a well.

Glass turns into plain slate for people who ask for less transparency (`prefers-reduced-transparency`), where `backdrop-filter` is
missing, and in print. Scrollbars follow the design too (`::-webkit-scrollbar`, with `scrollbar-color` for Firefox).

## Console

The browser console is silent. `lib/boot.ts` runs first in every page: each console method does nothing and cannot be reassigned, and
uncaught errors and unhandled rejections are marked handled so the browser prints nothing. The only output is the PineBrook banner,
once per page load. Server logs are untouched, and the browser's own report of a failed request cannot be hidden. To debug locally,
take the muting out of `lib/boot.ts`.

## First paint

Vercel's CDN answers with Brotli for HTML, RSC payloads, JavaScript and CSS, so the render-blocking bytes are already small.
`npm run check:brotli -- <page url>` shows what a deployment really sends; `next start` has gzip only, so check a deployment, not a
local run. The logo in the sidebar and on sign-in is `public/logo.webp` (128 px, 6 KB) instead of the 65 KB `logo.png`, which stays
as the tab icon. Both are cached for a day.

## Moving between screens

- **Main buttons stay in view.** Every screen's header is sticky, with the screen's actions in it (New Check, Connect, Get Full Access,
  See My Result, Save Modules, Add Person). A button that is a single click lives in the header, not at the foot of a long page.
- **A click answers at once.** Each screen has a `loading.tsx` (a grey skeleton from `components/PageSkeleton.tsx`), which Next.js also prefetches
  for every sidebar link. Settings and the unknown-address page have none on purpose: a loading screen starts the response before the page has decided,
  so a refusal could no longer answer a real 404 or redirect, and those two must answer exactly alike.
- **Pages already opened are kept in the browser** for 30 seconds (`experimental.staleTimes` in `next.config.ts`), so going back is instant. Saving
  anything calls `revalidatePath`, which clears that cache; only other people's changes can wait the 30 seconds.
- **Independent reads run together** (`Promise.all`), and the slow ones that are not the page's first paint, such as the scanner's status sync,
  stream in behind `<Suspense>`. The scanner's controls and law text are kept in memory for 5 minutes.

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
`ALERT_WEBHOOK_URL`, `UPTIME_TIMEZONE`, `SUPER_EMAILS`, `ADMIN_EMAILS`, `ACCESS_BLOCKED_EMAILS`, `STAFF_EMAIL_DOMAIN` to pass through.
Set `SUPER_EMAILS` before the first deploy: without it nobody has Settings.

Functions run in Singapore (`sin1` in `vercel.json`) and the Neon database is
created in `aws-ap-southeast-1` next to them. Set `NEON_REGION` and change
`vercel.json` together if you move them.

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
codes caught at a stand-in Resend endpoint (`RESEND_API_URL`), the roles and what each one sees, the audit log, the dashboard, the workflow board, the
uptime cron and incidents, the status page, requests from Home and the website in Queries, readiness and the DPDPA scanner as separate services against a stand-in scanner, module switches in Settings and who can see them, the super role, the sign-in email's six boxes, the log flush, phone widths and sign-out.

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
- `lib/boot.ts`: the script inlined at the top of every page's `<head>` (see Console).
- `components/`: `Button` and `SectionHeading` from the design system, the `Page` frame, shared panel styles in `parts.tsx`, and the workspace `Sidebar`, which shows only what the role and the module switches allow.
- `app/(workspace)/`: screens inside the sidebar shell.
- `app/(standalone)/`: sign-in.

Every screen reads and writes the Postgres database in `DATABASE_URL`; there is no sample
data. Tables are created on first use, so pointing `DATABASE_URL` at the live Neon
database is all it takes.
