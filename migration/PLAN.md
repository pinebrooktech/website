# Plan: blend PineBrook Accounts (id.pinebrooktechnologies.com) into pinebrooktechnologies.com

Status: plan, 3 Dec 2026. All decisions D1–D12 confirmed by the owner (defaults, except D12 as written). Nothing has been executed on `master` or `main`.
Scope change, 3 Dec 2026: at the owner's request the uptime and service status module (the `/uptime` and `/status` pages, `/api/cron/ping`, the Neon "uptime" function and its schedule, `src/lib/uptime/**`) was removed entirely. The sections below no longer carry it; `research/` still describes the app as it was audited, with it.

Scope change, 4 Dec 2026: at the owner's request the Data view module (`/id/data`, `src/lib/data/**`, the `data` permission and module switch, `DATA_ALLOW_PRIVATE`) was removed: it let staff open arbitrary Postgres links, and the independent review found its private-address guard could be bypassed. Past `data.*` audit entries stay readable; a saved `data` row in `app_modules` is ignored.

Scope change, 4 Dec 2026: at the owner's request the CI workflow (`.github/workflows/ci.yml`) was removed, because the repository is private. `vercel-deploy.yml` now deploys on push (`master` to production, the integration branch to a preview), and `auto-merge.yml` no longer waits for a `ci` check. The gates in this plan that name CI are run locally before pushing.
Note: `research/AUDIT.md` was written before D1 and says `/app`; read it as `/id`.
Evidence: `research/AUDIT.md` (code audit of both repos), `research/UX-REPORT.md` (live crawl of both sites).
Prompts for the orchestrator and every sub-agent: `PROMPTS.md`. History import: `scripts/import-accounts-history.sh` (tested).

## 0. Outcome

One Next.js 16 app in `pinebrooktech/website`, deployed as one Vercel project on `pinebrooktechnologies.com`:

- The marketing site stays public, statically pre-rendered and at its current URLs.
- The Accounts workspace lives under one prefix, `/id`, behind sign-in. `id.*` and `accounts.*` 308-redirect into it.
- The full Accounts history is on `master`: 73 commits plus the merge, 74 in all. Authors, dates and messages are
  unchanged, and `git blame` and `git log --follow` work.
- One design scheme everywhere: the Accounts "Slate Glass" look plus the `/dpdpa` editorial layout and type (§4).
  The old navy "night sky" system is retired.
- One header, footer, inquiry form, CTA vocabulary, services catalogue, readiness engine, button and token file.
  Visitors move between the site and the workspace without noticing a seam.

Out of scope: new product features (except those listed in §5), a real scheduling tool, a CMS, and changes to the DPDPA
scanner API (`dpdp-api`).

## 1. Decisions

✔ = confirmed by the owner. The rest are recommended defaults, which the plan assumes; confirm them or change them
before the phase that depends on them. Items marked ★ are expensive to change later.

| # | Decision | Default | Alternative and its cost |
|---|---|---|---|
| D1 ★ ✔ | URL of the workspace | **`/id/*`** (confirmed), set by one constant `APP_BASE = "/id"` in `src/lib/paths.ts`. Keeps the subdomain's name: `id.pinebrooktechnologies.com/x` → `pinebrooktechnologies.com/id/x` | — Every path goes through `appPath()` (Phase 4 enforces this), so the prefix stays a one-line change. |
| D2 ★ ✔ | Keep `id.*` as its own host? | No. `id.*` and `accounts.*` 308-redirect to `/id/:path*` | Host rewrite: needs host-aware rewrites, breaks previews and localhost, and splits cookies. Not recommended. |
| D3 ★ ✔ | Git history and authorship | Rewrite paths under `.migration/accounts/`, then merge (script). New SHAs, with a map file. **Every commit authored or committed by Claude is re-attributed to `pinebrooktech <cloud@pinebrooktechnologies.com>`** (the address GitHub links to the pinebrooktech account), and `Co-Authored-By: Claude` trailers are dropped. The merge and map commits are made as pinebrooktech too. All migration commits after the import use the same identity. | — |
| D4 ✔ | How the history reaches `master` | One integration PR from `dev/charming-hypatia-3vtv85`, merged into **`master`** with **Create a merge commit** (confirmed) | Squash: loses the 74 commits. Not allowed. |
| D5 ✔ | Accent phrase in headings | `/dpdpa` style: Newsreader 500 italic in `--accent-text`, on marketing pages only | Space Grotesk in `--accent-text` everywhere (the Accounts style) |
| D6 ✔ | Dark sections | Light slate everywhere. Smoked dark glass (the sidebar recipe) only for the home hero over its video and the closing CTA band of each page | Keep navy bands: contradicts the new scheme |
| D7 ✔ | "Call" CTAs with no scheduling tool | Remove the call wording. Use "Get in Touch" with the topic preset to "Discovery call" | Add a booking tool (out of scope) |
| D8 ✔ | Readiness scoring rules | Accounts rules (stored results stay comparable). The children's area counts only when the visitor says they process children's data. Add a parity test. | Accounts rules verbatim (counts the children's area by default) |
| D9 ✔ | Connect FAB | Remove it. The scrolled pill and the mobile header keep Get in Touch | Keep the FAB on mobile only, with a z-index token below the menu |
| D10 ✔ | Sessions at cutover | Accept one sign-out for everyone. Host-only cookie on the apex; never `.pinebrooktechnologies.com` | — |
| D12 ✔ | Database and environments | **One Neon branch: the default `main` (database `neondb`)** for production and previews. **Preview env = Production env** on the website Vercel project (confirmed). No Neon preview branch. | Previews share live data: a test inquiry or sign-in on a preview is real. Code that creates tables on first use (`lib/boot.ts`) runs against `neondb`, so no schema change ships before cutover. |
| D11 ✔ | Terms of Service link | Remove it until a `/terms` page exists | Write `/terms` (legal content needed) |

## 2. Target architecture

### 2.1 Tree

```
src/app/(marketing)/layout.tsx         website root layout + index.css (Tailwind). Never calls auth() or cookies().
src/app/(marketing)/page.tsx, capabilities/, industries/, mission/, contact/, privacy/, dpdpa/**
src/app/(app)/layout.tsx               Accounts root layout + app.css (no Tailwind preflight). robots: noindex.
src/app/(app)/id/page.tsx             redirect(appPath('/home'))
src/app/(app)/id/(standalone)/signin/**
src/app/(app)/id/(workspace)/**       incl. [...missing] and not-found.tsx
src/app/api/**                         auth, version, audit/export, workflow/live, dpdpa/scans/*, inquire, inquire-status
src/app/global-not-found.tsx           site-wide 404 (experimental.globalNotFound), marketing look
src/proxy.ts                           matcher: /id/:path* and the signed-in APIs only
src/auth.ts, src/neon.ts
src/lib/**                             Accounts lib/** (access, iam, db, dpdpa, queries, services, workflow, …) + website lib
src/components/ui/**                   shared primitives (§4.3)
src/components/site/**                 header, footer, inquiry dialog, marketing sections
src/components/app/**                  sidebar, workspace parts
src/styles/tokens.css                  the single token source (from Accounts app/tokens.css)
e2e/, scripts/, .github/workflows/ci.yml, deploy workflow
```

There are two root layouts because the CSS cannot share one. Accounts' `globals.css` is unlayered and would beat
every Tailwind utility on marketing pages, and Tailwind's preflight would restyle the app. Both layouts import the
same `tokens.css` (audit §1.6–1.7).

### 2.2 URL map

The full table is in audit §2.1. In short:

| Today | After |
|---|---|
| website routes | unchanged |
| `id.*/signin` | `/id/signin` (also `/signin` → 308 to `/id/signin`) |
| `id.*/<x>` | `/id/<x>` (home, readiness, services, dpdpa/**, queries, workflow/**, organisations, members, data, audit, account, settings) |
| `id.*/api/*` | `/api/*`, except `/api/queries*`, which is deleted (forms become in-process calls) |
| website `api/inquire*.ts` (Vercel functions) | `src/app/api/inquire*/route.ts`, calling `addQuery()` / `trackedQuery()` directly. Same JSON. Add rate limiting. |
| `id.*/*`, `accounts.*/*` | 308 → `https://pinebrooktechnologies.com/id/:path*` |
| Accounts `/logo.png`, `/logo.webp` | `/app-logo.png`, `/app-logo.webp` (they collide with the website's files) |

### 2.3 Auth, data, runtime

- Auth.js v5: `pages.signIn = appPath('/signin')` and `basePath` stays `/api/auth`. Use `trustHost`, or set `AUTH_URL`
  to the apex.
- The proxy matcher shrinks to `/id/:path*` and the signed-in APIs (audit §1.8). The `auth.ts` "authorized"
  callback must stop sending signed-out visitors on non-app paths to sign-in.
- Marketing pages must stay `○ Static` in `next build` output. The header learns whether the visitor is signed in
  without making pages dynamic: a client component calls `GET /api/session/hint`, which returns
  `{signedIn, name, initials}`, with `Cache-Control: private, no-store`.
- `next.config`: remove `output: 'export'`, merge `images`, add security headers. Set CSP, `frame-ancestors 'none'`
  and HSTS on `/id` (none today: audit §5.3). Add host redirects for `id.*` and `accounts.*`.
- `robots.txt`: add `Disallow: /id/`. `sitemap.xml` and `llms.txt`: marketing pages only.
- Neon: add the apex to the allowed origins in `neon.ts:6`.
- Env: the union in audit §1.10, listed in §2.4. Delete `QUERIES_INTAKE_SECRET`, `ACCOUNTS_QUERIES_URL` and `GOOGLE_SHEETS_*`
  from code in P3; delete them from Vercel only after cutover, because the live site still uses them until then.
- Package manager: npm. Delete `bun.lock`. Use TypeScript 7 with strict mode, and add `@types/react-dom`.
  `next lint` no longer exists: use `tsc` + `eslint` directly if wanted.

### 2.4 Environment checklist (D12)

Names only; the owner sets values. The website Vercel project holds every variable below, with the **same value in
Production and Preview**. "Copy" means copy the value unchanged from the Accounts Vercel project.

| Variable | Needed | Value / note |
|---|---|---|
| `AUTH_SECRET` | required | copy (changing it signs everyone out) |
| `DATABASE_URL` | required | Neon `main` branch, database `neondb`, pooled connection string (copy) |
| `RESEND_API_KEY`, `MAIL_FROM` | required | copy; sign-in codes fail without them |
| `SUPER_EMAILS`, `ADMIN_EMAILS` | required | copy |
| `DPDP_API_URL`, `DPDP_API_AUTH_SECRET` | required for website scans | copy |
| `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET` | optional | copy; without them the workflow board polls |
| `ROLE_SWITCH_EMAILS`, `STAFF_EMAIL_DOMAIN`, `ACCESS_BLOCKED_EMAILS` | optional | copy if set |
| `DPDP_STAFF_EMAIL_DOMAIN`, `DPDP_REPORT_ORIGIN`, `DPDPA_GUEST_FREE_SCANS` | optional | copy if set |
| `APP_TIMEZONE` | optional | time zone for dates and times in the workspace (default `Asia/Kolkata`); copy the old `UPTIME_TIMEZONE` value if it was set |
| `QUERIES_INTAKE_SECRET`, `ACCOUNTS_QUERIES_URL` | live site only | keep until cutover, then delete |
| `GOOGLE_SHEETS_ID`, `GOOGLE_SHEETS_WEBHOOK_URL` | unused | delete |

Not set by hand: `VERCEL_*`, `NODE_ENV`, `BUILD_ID`/`NEXT_PUBLIC_BUILD_ID` (derived at build), `POSTGRES_URL` (fallback
only), `E2E_*`, `RESEND_API_URL` (tests only).

GitHub Actions secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (deploy and token health). CI needs none:
its Postgres is a service container. `PINEBROOK_PAT` is no longer used and can be deleted.

## 3. Git and history

Facts: Accounts `main` at `141b03d` (frozen from Phase 0) has 73 commits: 22 merges, 51 others, 34 on the first-parent line (PRs #1–#20). Its root
files collide with website files: `package.json`, `package-lock.json`, `tsconfig.json`, `README.md`, `.gitignore`,
`.env.example`, `vercel.json`, `public/logo.*`, and Next's `app/` (beside website's `src/app/`).

Method, tested in a scratch clone:

1. `migration/scripts/import-accounts-history.sh` clones Accounts. It rewrites every path in every commit under
   `.migration/accounts/` with `git filter-branch`, which ships with git, so no install is needed. It then merges
   with `--allow-unrelated-histories` and records `migration/accounts-sha-map.tsv` (old → new SHA).
   - The merge cannot conflict, because no path overlaps.
   - The branch gains 73 + 1 = **74 commits**, plus one commit for the map file.
   - Dates and messages are unchanged. Authors are unchanged except Claude: its 15 commits (author and committer)
     become `pinebrooktech`, and the 13 `Co-Authored-By: Claude` trailers are removed (D3). Tested: no Claude author,
     committer or co-author trailer remains; 52 commits stay itsyashvardhan, 6 PineBrook Technologies.
   - The 15 `Claude-Session:` link lines in those messages are kept as written (they are links, not authorship).
   - `git log --follow` and `git blame` reach the original Accounts commits: verified on `lib/access.ts`, 17 commits
     and blame back to PR #4.
2. Relocation commits use only `git mv` (100% renames, so `--follow` keeps working; a content edit in the same commit
   breaks this). Group them: app routes, api, lib, components, root files into a holding area.
3. Then integration commits: merge the root configs, layouts, proxy and so on. Root files from Accounts are merged
   into the website's copies and then deleted from `.migration/`. When Phase 3 ends, `.migration/` is empty and
   removed.

Mechanics on GitHub:

- `auto-merge.yml` **squash-merges every non-draft PR as soon as it is opened or marked ready**, and does not wait for
  checks. Branch protection is not available on this plan (the API answers 403), so required checks cannot enforce
  anything.
- Phase 0 therefore lands a small PR on `master` first. It skips PRs labelled `keep-history`, and waits for the `ci`
  check before merging any PR. It has to land first because `pull_request_target` runs the workflow from the base
  branch.
- The integration PR is opened as a **draft** with the label `keep-history`. When it is ready, it is merged with
  `merge_method=merge` (a person decides).
- `master` stays deployable at every first-parent commit. Intermediate integration commits do not build: they are
  history, not deploys. Previews come from the branch (Phase 0 adds a preview deploy job).
- Accounts repo: freeze `main` from the start of Phase 1 (no merges; the import is a snapshot of `141b03d`). Afterwards, point its README to the website repo and archive
  it after a 14-day soak. Accounts PR links stay valid there, and the SHA map translates them.
- Commit identity for all migration work: `git config user.name pinebrooktech` and
  `git config user.email cloud@pinebrooktechnologies.com` (D3).
- Commit style: website uses conventional commits (`feat(id): …`). Accounts history keeps its own messages.

## 4. Design: one scheme, "Slate Glass editorial"

The target merges the two pieces the user named:

- **id** (Accounts `app/tokens.css` + `globals.css`, mirrored in the design canvas `look.css`): materials and
  controls. The split is 60% liquid glass for surfaces, 30% slate for ground, text and rules, and 10% neumorphism for
  controls only.
- **`/dpdpa`**: the marketing layout. Big light display type, numbered rules, generous bands, a calm editorial rhythm,
  and the italic accent phrase (D5).

The old system (design-system artifact "PineBrook": navy Midnight/Daylight bands, flat cards, glows) is superseded.
Its content rules stay valid: voice, numbers, no emoji, one accent phrase per heading, Title Case buttons.

### 4.1 Tokens

`src/styles/tokens.css` is the single source, taken from Accounts `app/tokens.css`. Tailwind reads it through
`@theme inline { --color-primary: var(--primary); … }`. Website `--color-*`, `--brand-*` and `--lt-*` names become
aliases for one release, then go.

Delete `src/components/dpdpa/styles.ts`, the `@theme` colour literals in `src/index.css`, and all 496 arbitrary
`[#hex]` classes. Add a lint rule (a grep in CI) that rejects new `-[#` colour classes.

Fix the font bug at the same time: put the `next/font` variable classes on `<html>`, not `<body>`, so that
`--font-sans` resolves (UX §6.3).

### 4.2 Rules

- **Ground:** slate-50 page with the blue radial light (the id sign-in body). Bands alternate `--surface` and
  `--surface-alt`, never navy.
- **Surfaces:** cards, panels, dialogs, the nav pill and toasts use `--surface-raised` + `--shadow-glass` +
  `--glass-filter`, at radius `--radius-2xl` (cards) or `--radius-3xl` (panels and dialogs).
- **Controls:**
  - Primary buttons use `--primary-fill` with the neumorphic raised shadow.
  - Secondary buttons use `--neu-fill` + `--neu-raised-sm`.
  - Fields use `--field` + `--neu-inset`.
  - All controls share one radius, `--radius-lg`, and two heights, 40 and 48. The minimum touch target is 44 px.
- **Type:**
  - Space Grotesk for display, Inter for body (never above 600), JetBrains Mono for labels and identifiers.
  - The marketing H1 follows the `/dpdpa` scale (96/84 px, weight 500, tracking −2.4px), with a Newsreader italic
    accent (D5).
  - The UPPERCASE hero style is retired.
- **Dark:** only smoked glass (`data-theme="dark"` on that block) for the home hero and closing CTA bands (D6).
  Dialogs are light glass on every page.
- **Motion:** keep `Reveal`. Restrict ScrollSmoother to the marketing layout and switch it off under reduced motion.
- **Accessibility:** contrast 4.5:1 in both themes, a visible focus ring (`--focus-ring`), real buttons and links, and
  `aria-label` on icon-only buttons.

### 4.3 Shared primitives (`src/components/ui/`)

| Primitive | Replaces |
|---|---|
| `Button` (variants primary, secondary, ghost; sizes md, lg; `href` renders an `<a>`) | website `src/components/Button.tsx`, Accounts `components/Button.tsx`, `styles.ts`, ad-hoc `pb-btn` classes |
| `Card` / `GlassPanel` | flat cards on site, `.pb-card` in app |
| `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Segmented` | website form inputs (3 styles), app `.input`, `.seg`, `.field` |
| `SectionHeading` (`accent`, `lead`, `as`) | both `SectionHeading`s, the dpdpa `ui.tsx` heading |
| `Badge`, `StatusDot` | app `.badge`, website pills |
| `Dialog` | `InquiryModal`, the challenge panel, the readiness send dialog |
| `Toast` | website `Toast`, Accounts `UpdateToast` (same look, two uses) |
| `Chip` (link or button, one shape) | sector chips (full radius) and role cards (12 px) |
| `CodeBoxes` | stays in sign-in, restyled by tokens |

### 4.4 CTA vocabulary

Title Case. At most one primary button per section.

| Intent | Label | Variant | Target |
|---|---|---|---|
| Contact | **Get in Touch** | primary in the header, secondary elsewhere | the one `InquiryDialog`. An optional `topic` preset replaces "Discovery call", "Talk to a privacy engineer", "Set up your governance plan", "Request a scoped readiness audit", "Let's Build Together" and "Find your delivery bottleneck" |
| Readiness self-check | **Start the Readiness Check** | primary | `/dpdpa/readiness` |
| Website scan | **Scan Your Website** | primary or secondary | `appPath('/dpdpa/new')`, gated by sign-in ("first 3 scans free") |
| Service request | **Request This Service** | primary | signed in: one-click request (`/id/services`); signed out: `InquiryDialog` with the topic preset |
| Email a resource | **Email Me the Checklist** / **Email Me the Guide** | primary inside the form | inline form → Queries |
| Sign in | **Sign In** | ghost | `appPath('/signin')` |
| Workspace | **Open Workspace** | primary (signed-in header) | `appPath('/home')` |
| Form submit | **Send Inquiry** | primary | — |

`/dpdpa` keeps one readiness CTA in the hero and one in the closing band. The body CTA becomes "Scan Your Website", a
different intent. "Get your sector checklist" becomes "Email Me the Checklist" on every sector page.

### 4.5 Navigation

```
[logo → /]  Capabilities ▾   DPDPA ▾   Industries ▾   Company ▾            Sign In   [Get in Touch]
                                                                            (signed in: avatar ▾ + [Open Workspace])
Capabilities: Digital Advisory · Global Capability Centre · Productivity Engineering · All solutions (/#solutions)
DPDPA:        CHECK   Readiness check · Scan your website
              SERVICES Consulting · Implementation · Governance
              EXPLORE  By sector (was "Industries") · For organisations · For professionals · FAQ and glossary
Industries:   Healthcare Analytics · Global Manufacturing · Pharma Distribution · Global Mid-market
Company:      Mission · How we close the gap · Leadership · Contact · Privacy
Avatar menu:  Workspace · Your account · Sign Out
```

- The scrolled pill keeps Get in Touch and the account entry (UX §6.10).
- Mobile: an accordion menu that scrolls (`overflow-y:auto; overscroll-behavior:contain`). The CTA and Sign In are
  pinned at the bottom. Z-index scale tokens: `--z-header`, `--z-menu`, `--z-dialog`, `--z-toast`.
- Footer:
  - Solutions come from the catalogue, with real anchors.
  - DPDPA, Company, and Account (Sign In or Workspace).
  - Legal: Privacy, plus Terms per D11.
  - Delete the dead Facebook link or give it a real URL.
- App: the sidebar logo goes to `appPath('/home')`. The sidebar footer gains a "pinebrooktechnologies.com" link.
- Sign-in page: the slim marketing header (logo to `/`, Get in Touch) and the marketing footer around the glass card.
  Testimonials and the trust badge become shared components, also shown on `/` and `/dpdpa`.

## 5. Blending and de-duplication

| Area | Keep | Delete or merge | Notes |
|---|---|---|---|
| Services catalogue | Accounts `lib/services/catalogue.ts` (+ an icon key) | website `ExecutionGap.tsx:20-75` data | Both use the same 9 items word for word. The catalogue adds DPDPA as a 10th. |
| Readiness engine | Accounts `lib/dpdpa/readiness.ts` + catalogue questions | website copies inside `ReadinessCheck.tsx`. Rename website `lib/dpdpa.ts` (SEO helpers only) to `lib/seo/dpdpa.ts`. | D8 sets the scoring rule. Add a parity unit test. |
| Readiness journey | public `/dpdpa/readiness` (anonymous, local) | — | New: "Save and Track This Check" signs in (as a guest) and stores the result in `/id/readiness`. The signed-in `/id/readiness` page reuses the same form component. |
| Website scan | `/id/dpdpa/new` | sign-in "Check your DPDP Readiness" headline | New: `/dpdpa` gets a "Scan Your Website" band (3 free scans) linking through sign-in. One spelling sitewide: "DPDPA". |
| Forms | `InquiryDialog` + `/contact` inline variant, both on one `InquiryForm` | the challenge-panel form, the old modal markup, `api/inquire*.ts` Vercel functions, `app/api/queries/**`, intake secret | One field set; `required` on starred fields. Rate-limit by IP hash. |
| Request status | `trackedQuery()` in-process | HTTP hop via `api/inquire-status.ts` | The website readiness "status of your request" keeps working. |
| Testimonials, trust badge | Accounts `Testimonials.tsx`, `Trust.tsx` → `components/site/` | — | Shown on sign-in, `/`, `/dpdpa`. |
| Buttons, headings, toasts | `components/ui/*` | both `Button.tsx`, both `SectionHeading.tsx`, `Toast`/`UpdateToast` markup | |
| Tokens and styles | `src/styles/tokens.css` | `styles.ts`, `index.css` colour literals, `brand-*`/`lt-*` aliases after one release | |
| Logos | website marks; Accounts 6 KB WebP renamed `app-logo.webp` | duplicate same-name files | |
| Docs | website `README.md` (site and workspace: run, env, deploy) + `APP.md` (Accounts' README sections) + `migration/` | Accounts `README.md` | Website `.gitignore` ignores `docs/*` and `*.txt`, which is why the plan lives in `migration/` and the SHA map is `.tsv`. |
| Skills | Accounts `.claude/skills/unslop` → website `.claude/skills/` | — | |
| CI | Accounts `ci.yml` (Postgres + tsc + build + e2e) + website deploy | — | The deploy job waits for CI. Delete the Vercel git integration of the Accounts project. |

Defects to fix on the way (UX §6): mobile menu scroll, FAB overlap, fonts, `/privacy` mailto (server/client boundary:
pass the address as a string prop), dead footer links, 404 title, the scrolled nav CTA, tap targets ≥ 44 px, things
that look clickable but aren't, the two "Industries", and footer anchors.

## 6. Phases and gates

Model tiers (the owner assigns a model to each tier in the session prompt; model names are not kept in the repo):
**lead** = the orchestrator (O), which plans, runs every gate and merges; **worker** = agents that change code
(H, P, R, D, N, M1–M3, B, A); **helper** = agents that read, crawl, inspect or review (Q, V, and any ad-hoc search).
A helper never edits the repository.

Owner letters refer to agents in `PROMPTS.md`. Work happens on `dev/charming-hypatia-3vtv85`. Parallel agents use
`git worktree` branches that the orchestrator merges back locally. Push only the integration branch.

| Phase | Work | Owner | Exit gate |
|---|---|---|---|
| P0 Prep | Confirm D1–D11. Freeze Accounts `main`. PR to `master`: auto-merge honours `keep-history` and waits for CI; a preview deploy job for the integration branch. Set Preview env = Production env (D12, §2.4). Check that production website forms still reach Accounts (audit finding 15: `ACCOUNTS_QUERIES_URL` default). | O | the workflow PR is merged; previews deploy; the forms check is answered |
| P1 History | Run the import script. | H | 74 new commits (73 + merge) + map commit; `git diff master -- . ':!.migration' ':!migration'` is empty; blame spot-checks |
| P2 Relocate | Pure `git mv` commits into the §2.1 tree; root files into a holding area. | H | every rename at 100% similarity; `git log --follow` on 5 sample files reaches PR #1–#20 |
| P3 Platform | Merge package.json, tsconfig (`@/*` → `src/*`), next.config, two root layouts, proxy, auth, env example, vercel.json, CI; forms in-process; delete `/api/queries`. | P | `npm ci && npx tsc --noEmit && npm run build` green; every marketing route `○`/`●` in build output; Accounts e2e green against Postgres |
| P4 Prefix | `APP_BASE` + `appPath()`; rewrite 155 literals in 42 files and 87 in e2e; auth pages; redirects; `revalidatePath`. | R | e2e green; CI grep finds no app path literal outside `paths.ts` |
| P5 Foundation | `tokens.css`, Tailwind bridge, font fix, `components/ui/*`, z-index scale, hex lint. | D | primitive gallery page (dev only) screenshotted in light and dark; contrast check passes; no old `Button` imports remain |
| P6 Chrome | Header (desktop, scrolled, mobile), footer, `InquiryDialog`, session hint, account menu, `global-not-found`, blended sign-in, sidebar link back to site. | N | keyboard-only nav test; mobile menu reaches its last item at 390×664; 404 has its own title; sign-in ↔ site links both ways |
| P7 Pages | Restyle in parallel, each with its own files: 7a `/dpdpa/**` (start with `dpdpa/ui.tsx`), 7b home sections, 7c capabilities, industries, mission, contact, privacy, 404. | M1 M2 M3 | 0 arbitrary hex classes; CTA labels match §4.4; before/after screenshots per page at 1440 and 390 |
| P8 Blend | Catalogue, readiness engine + save-to-account, scan band, testimonials/trust on marketing, service requests, delete duplicates. | B | parity test for readiness; e2e for anonymous check → sign-in → saved check; for website inquiry → Queries row; for signed-in request |
| P9 App align | Workspace pages and sign-in on `components/ui`; match the design canvas boards. | A | canvas boards vs live screens reviewed side by side; e2e green |
| P10 QA | Full crawl and link check, axe, Lighthouse, CSP and headers, robots/sitemap/llms, SEO parity (titles, canonicals, JSON-LD), rate limit on intake. | Q, then V | report with 0 blockers; independent review findings fixed or accepted |
| P11 Cutover | §8 runbook. | O + owner | smoke checks pass on production |
| P12 Decommission | After 14 days: archive Accounts repo, delete the old Vercel project, mark the old design-system artifact superseded, remove compatibility aliases. | O | — |

## 7. Verification matrix

- **Build:** `tsc` strict, `next build` (static marketing routes listed), `npm run e2e` (Accounts suite with the
  `/id` paths), and the new unit tests for readiness parity and `appPath`.
- **History:** commit count, the SHA map, `--follow` and `blame` samples, `.migration/` gone by the end of P3.
- **UX** (QA agent, Claude in Chrome where available, else Playwright):
  - every route at 1440 and 390;
  - nav trees, the mobile menu reaching its end, dialogs;
  - the CTA inventory diffed against §4.4;
  - no link that looks like a button but does nothing;
  - tap targets ≥ 44 px;
  - the site ↔ workspace round trip signed out and signed in (as guest, client, employee, admin, super), using the
    role switch on a preview.
- **Design:** no hex outside `tokens.css`; one radius per control type; fonts actually rendered = Inter, Space
  Grotesk, JetBrains Mono, Newsreader (computed style check); contrast.
- **Security:** proxy matcher tests (marketing is never redirected; `/id/*` always is); headers present; no secret
  in client bundles (`grep` the `.next/static` output for env names); intake rate limit; noindex on `/id`.
- **SEO:** same titles, descriptions, canonicals and JSON-LD as today on every marketing URL; sitemap has no `/id`;
  404s return 404.

## 8. Cutover runbook

1. **Vercel:** the website project gains every Accounts env var, with production values. Its framework switches from
   static to Next server automatically when `output: 'export'` goes.
2. **Neon:** update the realtime allowed origins **before** the redirects. Delete the old `uptime` function and its
   `uptime-every-5-min` schedule from the Neon project (removed from `neon.ts` on 3 Dec 2026). Run
   migrations if `lib/boot.ts` needs them. It migrates on boot, and there is one Neon branch (D12), so previews
   already run against `neondb`: no schema change ships at cutover, and nothing needs a separate preview branch.
3. Merge the integration PR with a merge commit. The deploy workflow ships `master`.
4. Smoke production:
   - `/`, `/dpdpa`, `/dpdpa/readiness` are static, fast and unchanged in content;
   - `/id` redirects to sign-in;
   - a sign-in code arrives (Resend `MAIL_FROM` unchanged) and lands in `/id/home`;
   - an inquiry from `/contact` appears in `/id/queries`.
5. **Domains:** attach `id.pinebrooktechnologies.com` and `accounts.*` to the website project with the 308 host
   redirects. Detach them from the old project, which stays paused for rollback.
6. Tell users they must sign in once more (D10). Update the sign-in email copy only if the plain-text sentence stays
   identical, because Gmail's "Copy code" depends on it.
7. **Rollback:**
   - `git revert -m 1 <merge>` on `master` restores the static site.
   - Re-attach `id.*` to the old Accounts project.
   - The database is shared and unchanged, so no data rollback is needed.

## 9. Risks

| Risk | Mitigation |
|---|---|
| Auto-merge squashes the integration PR | P0 workflow change; draft PR + `keep-history` label; manual merge-commit |
| Marketing pages become dynamic and lose speed or SEO | Marketing layout never touches `auth()` or `cookies()`; build-output gate; session hint is client-side |
| Proxy redirects public pages, or a soft-404 catch-all | narrow matcher + catch-all under `/id` + matcher tests |
| CSS bleed between Tailwind and app CSS | two root layouts; shared tokens only |
| Scanner PDF and report rely on `DPDP_REPORT_ORIGIN` and the external scanner web app | keep env, smoke the PDF button on preview |
| Readiness scores shift for returning visitors | D8 + parity test; website results were browser-only anyway |
| Large diff overwhelms review | phased commits, owner per phase, independent reviewer agent V, before/after screenshots |
| Next 16 API differences | every agent reads `node_modules/next/dist/docs/` before writing code (website `AGENTS.md`) |
