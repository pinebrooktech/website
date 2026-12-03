# Merge audit: `website` + `Accounts` → one Next.js app on pinebrooktechnologies.com

Read-only audit, 2026-12-03. Heads audited:

- website: `/home/user/website` @ `4856532` (master = `dev/charming-hypatia-3vtv85`, identical SHAs), 120 commits.
- Accounts: `/home/user/Accounts` @ `96b6cfb` (main = `dev/charming-hypatia-3vtv85`, identical SHAs), 69 commits.

Verified by running (in a scratchpad copy, never in the repos): `npm ci && next build` of website (all 22 pages
prerender as Static/SSG, exit 0); `tsc --noEmit` of website with TypeScript 7.0.2 (0 errors) and with `--strict`
(1 error); scripted comparisons of the readiness model and the services catalogue (identical, see §3).

---

## 0. Decisions in one screen

1. **Prefix: `/app`** for the whole authenticated app (`/app/signin`, `/app/home`, `/app/dpdpa`, ...). API routes
   stay at `/api/*`. `id.*` and `accounts.*` become 308 redirect hosts to `/app/:path*` (§2.3).
2. **Two root layouts** (`src/app/(marketing)/layout.tsx`, `src/app/(app)/layout.tsx`, no `src/app/layout.tsx`).
   This is required, not cosmetic: Accounts' `globals.css` is *unlayered* and would override every Tailwind utility
   on marketing pages (`a { color }`, `body`, `body::before`), and its `[...missing]` catch-all would turn every
   marketing 404 into a sign-in redirect (§1.6, §2.2).
3. **proxy.ts matcher must shrink to `/app/:path*` + the authed APIs.** Today it matches every path, and
   `auth.ts:61-64` redirects every signed-out request except `/signin` to the sign-in page (§1.8).
4. **Forms become internal**: delete `api/inquire.ts`, `api/inquire-status.ts`, `app/api/queries/**`,
   `QUERIES_INTAKE_SECRET`, `ACCOUNTS_QUERIES_URL` (§3.4).
5. **The readiness model is the same model, data byte-identical** (10 areas, 21 questions, weights sum to 100). Keep
   `lib/services/catalogue.ts` + `lib/dpdpa/readiness.ts`; website `ReadinessCheck.tsx` imports from them (§3.2).
6. **TypeScript 7 + strict** is safe for website code: 0 errors under TS 7, 1 under `--strict` (missing `@types/react-dom`).
7. **No website page uses the glass/slate/neumorphic scheme today**, including `/dpdpa`. Every visual
   component needs restyling; 496 hard-coded hex classes, 44 distinct colours (§4).
8. **Everyone is signed out once** at cutover (host-only Auth.js cookie on `id.*` cannot be read on the apex). Accept it;
   do not widen the cookie to `.pinebrooktechnologies.com` (§5.2).

---

## 1. Build/runtime conflict matrix

### 1.1 Packages (resolved versions from each `package-lock.json`)

| Package | website | Accounts | Resolution |
|---|---|---|---|
| next | ^16.4.5 → 16.4.5 (bun.lock: 16.4.6) | ^16.4.6 → 16.4.6 | 16.4.6 |
| react / react-dom | ^19.0.1 → 19.2.7 | ^19.3.1 → 19.3.1 | 19.3.1 |
| typescript | ~5.8.2 → 5.8.3 | ^7.0.2 → 7.0.2 | 7.0.2 (verified, §1.2) |
| @types/react | 19.2.17 (**in `dependencies`**) | 19.3.0 (dev) | 19.3.0, devDependency |
| @types/react-dom | none (cause of the only strict error) | 19.3.0 | add |
| @types/node | ^22.14 → 22.20.0 | ^26.6.6 | 26.x (CI runs Node 22 in both repos) |
| tailwindcss, @tailwindcss/postcss | 4.3.2 | none | keep, marketing only (§1.6) |
| motion, gsap, @gsap/react, lucide-react, clsx, tailwind-merge | used | none | keep |
| next-auth 5.0.0-beta.32, pg, @neon/*, @vercel/functions, server-only | none (server-only unused) | used | keep |
| playwright | none | dev | keep (e2e) |
| dotenv, esbuild, tsx, server-only | listed, **0 imports** in `src/` or `api/` | n/a | drop |

Other package.json differences: website `"name": "react-example"`, `"type": "module"` (needed by `postcss.config.js`'s
`export default`; rename it `postcss.config.mjs` if the merged package is not `type: module`); scripts `dev -p 5000`,
`start: npx serve out` (static only, must become `next start`), `lint: next lint` (removed in Next 16, see
`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:61`). Accounts adds `typecheck`,
`check:brotli`, `e2e`.

**Package manager:** website has both `bun.lock` and `package-lock.json`, and they disagree (next 16.4.6 vs 16.4.5).
Accounts and both CI files use npm (`npm ci`, `actions/setup-node` with `cache: npm`). Delete `bun.lock`.

### 1.2 TypeScript and tsconfig

| Option | website `tsconfig.json` | Accounts `tsconfig.json` | Merged |
|---|---|---|---|
| strict | `false` (l.25) | `true` (l.9) | `true`: website passes with 1 fix (add @types/react-dom; `ExecutionGap.tsx:5` imports `createPortal`) |
| paths `@/*` | `./*` (l.18), **0 uses** in website | `./*` (l.24), 363 imports (`@/lib` 245, `@/components` 107, `@/auth` 6, `@/app` 5) | `@/*` → `./src/*` once Accounts moves under `src/` |
| baseUrl | none | none | none (deprecated in TS 6/7) |
| experimentalDecorators, useDefineForClassFields:false | set | no | drop (no decorators in website) |
| allowImportingTsExtensions | set | no | drop (no `.ts` imports) |
| lib/target | ES2022 + DOM | ES2022, dom, esnext | Accounts' |
| include | adds `**/*.mts` | `**/*.ts(x)` | Accounts' + `.mts` harmless |

### 1.3 next.config

| | website `next.config.mjs` | Accounts `next.config.ts` |
|---|---|---|
| output | `'export'` (l.3): static HTML into `out/`, no server | server (default) |
| images | `unoptimized: true` (l.5); neither repo uses `next/image` | default |
| turbopack | `root: process.cwd()` (l.7) | none |
| env | none | `NEXT_PUBLIC_BUILD_ID` from `VERCEL_DEPLOYMENT_ID` (l.5), read by `/api/version` + `UpdateToast` |
| headers() | none (in vercel.json instead) | `Cache-Control` for `/logo.png`, `/logo.webp` (l.11-16) |
| redirects/rewrites | none | none |

Merged: one `next.config.ts`, no `output`, keep `env`, add the old-host redirects (§2.3), `experimental.globalNotFound`
(§2.2) and security headers for `/app/*` (§5.3). Having both `.mjs` and `.ts` at the root is ambiguous: keep one.

### 1.4 vercel.json

| | website | Accounts |
|---|---|---|
| headers | `/assets/(.*)` immutable 1y; `/(.*).(webp\|png\|ico\|txt\|xml)` 1 day (l.4-20). Note: there is no `public/assets/`; the second rule also catches Accounts' logos and the `.txt`/`.xml` SEO files | none |
| git.deploymentEnabled | `master: false` (l.23): Vercel git deploys off; deployed by `vercel-deploy.yml` | `"**": false, main: true`: Vercel git integration deploys `main` |
| regions | default | `sin1` (Neon is `aws-ap-southeast-1`) |

Merged: `regions: ["sin1"]` (database next to functions; static pages are on the CDN anyway), website's header rules,
and **one** deploy path, chosen deliberately (git integration vs the PAT-driven CLI workflow, §1.9).

### 1.5 Vercel `api/` functions vs Next route handlers

- website `api/inquire.ts` and `api/inquire-status.ts` are standalone Vercel Node functions with hand-rolled
  `VercelRequest/VercelResponse` types (`api/inquire.ts:1-14`), built beside a static export.
- Accounts uses App Router route handlers under `app/api/*` (9 handlers, list in §2.1).
- With a server Next build, both would share the `/api/*` namespace on Vercel, with two runtimes and two routing
  mechanisms. Do not keep both: convert to `src/app/api/inquire/route.ts` + `.../inquire-status/route.ts` calling
  `addQuery()`/`trackedQuery()` in process (§3.4), and delete the root `api/` directory.

### 1.6 CSS: Tailwind v4 (website) vs plain CSS tokens (Accounts)

**The real conflict is cascade layers, not class names.** Tailwind v4 emits preflight in `@layer base` and utilities in
`@layer utilities`. Accounts `app/globals.css` (713 lines) and `app/tokens.css` (175) are **unlayered**, and unlayered
rules beat any layered rule whatever its specificity. If both stylesheets reach one page:

- `globals.css:8-9` `a { color: var(--link) } a:hover { color: var(--ink) }` overrides every Tailwind text colour on
  links (Navbar, Footer, CTAs, CrossNav).
- `globals.css:5` `body { background: var(--slate-100); color: var(--lt-ink) }` and `:7` `body::before` (fixed
  gradient backdrop) fight website `index.css:111-116` `body { background-color: var(--color-brand-surface) }`. Both
  are unlayered, so the result depends on stylesheet order.
- `globals.css:10-12` focus outlines and the scrollbar rules (`:14-22`) restyle marketing controls and scrollbars.
- `index.css:118-121` `h1..h6 { font-family: display; text-wrap: balance }` and `index.css:188-195` (reduced motion
  zeroes all transitions) leak into Accounts.
- `lib/boot.ts` (inlined in Accounts `app/layout.tsx:22`) mutes the browser console. Keep it out of marketing pages.

**Preflight vs Accounts** (only if Tailwind is ever loaded in the app layout): preflight zeroes margins, list styles,
heading sizes and button backgrounds. Accounts mostly sets these inline (63/67 `<h2>` and 73/83 `<p>` carry style or
class, `parts.tsx:25` `h2 = { margin: 0, ... }`), but 10 bare `<p>`, 3 bare `<h2>`, 2 bare `<ul>` and 1 bare `<dl>`
rely on UA defaults. **Do not import Tailwind (or preflight) in the app layout.**

**Class-name collisions:** few. Website custom classes (`index.css`): `.eyebrow`, `.glass-panel` (defined, never
used), `.premium-wordmark-*`, `.reverse-spin`, `.animate-flow-brook`, `.card-split-bg-0..4`. Accounts defines ~280
classes (`.page`, `.badge`, `.table`, `.notice`, `.input`, `.field`, `.switch`, `.pb-btn*`, `.shell*`, `.wf-*`,
`.rp-*`, ...). Intersection with website class usage: **only `sr-only`** (same semantics). No website file uses
`.page`, `.badge`, `.table`, `.notice` or `.pb-btn`. Side effect: Tailwind v4 scans the whole repo, so Accounts'
`className="table"` makes Tailwind emit `.table{display:table}` (harmless; Accounts' unlayered `.table` wins). Add
`@source not` for the app folders to keep the marketing CSS lean.

**Custom-property collisions:** Tailwind's own theme vars `--font-sans/--font-display/--font-mono` and
`--radius-lg/xl/2xl/3xl` have the same names as Accounts tokens (`tokens.css:138-149`), with **identical values**
(8/12/16/24 px, same font stacks). Website colours are `--color-brand-*`/`--color-lt-*`; Accounts' are `--brand-*`/`--lt-*`
(`tokens.css:24-40`, already remapped to slate). The names do not overlap, so nothing is shared today.

**Resolution:** two root layouts with separate CSS entry points: marketing `index.css` (Tailwind + tokens), app
`globals.css` (unchanged). Navigating between root layouts is a full page load (Next docs, multiple root layouts), so
neither stylesheet survives into the other's pages.

### 1.7 Root layouts

| | website `src/app/layout.tsx` | Accounts `app/layout.tsx` |
|---|---|---|
| lang | `en-IN` | `en` |
| fonts (same CSS var names) | Inter (all weights), Space Grotesk, JetBrains Mono, **Newsreader** italic 500 | Inter 400-600, Space Grotesk 400-700, JetBrains Mono 400-600 |
| metadataBase | `https://pinebrooktechnologies.com` (l.21) | `https://accounts.pinebrooktechnologies.com` (l.11), stale (host is `id.*`) |
| head | preload `/logo.webp`, `/pinebrook_logo.webp`; Organization + WebSite JSON-LD | `BOOT_SCRIPT` (sidebar state + console mute) |
| body | Navbar, SmoothScroll (Lenis-style), Footer, InquiryModal, ScaleOperationsBot, Toast, `InquiryModalProvider` | bare `{children}`; shell in `(workspace)/layout.tsx` |

Share one `src/lib/fonts.ts` (union of weights) and keep the two layouts separate.

### 1.8 proxy.ts (Next 16 middleware) on public pages

- `proxy.ts:23` matcher: everything except `api/auth|api/cron|api/queries|api/version|_next/static|_next/image|favicon.ico|logo.png|logo.webp`.
- `auth.ts:61-64` `authorized()`: no session → allowed **only** for `pathname === "/signin"` (otherwise redirect to
  sign-in); with a session, `/signin` and `/` → redirect `/home`.
- Dropped into the merged app as is, **every marketing page, including `/`, would redirect anonymous visitors to sign-in**,
  and signed-in staff opening the homepage would land in `/home`. Even with `authorized()` fixed, Auth.js would decode
  the JWT on every marketing request.
- Required: `matcher: ["/app/:path*", "/api/audit/:path*", "/api/dpdpa/:path*", "/api/workflow/:path*"]`;
  `authorized()` allows `/app/signin`, redirects `/app` and `/app/signin` → `/app/home`; `pages: { signIn: "/app/signin",
  error: "/app/signin" }` (`auth.ts:38`); `signOut({ redirectTo: "/app/signin" })` (`(workspace)/layout.tsx:12`).
- `proxy.ts` must live in `src/proxy.ts` when the app is in `src/app` (Next docs `proxy.md:23`).
- Per the Next docs (`proxy.md:249-251`), Server Functions are POSTs to the page route, so marketing-page server
  actions will (correctly) not pass through the proxy. Accounts actions already check the role inside
  (`lib/session.ts`); keep that.

### 1.9 CI/CD workflows

| Workflow | Repo | Trigger | What it does |
|---|---|---|---|
| `auto-merge.yml` | website | `pull_request_target` opened/reopened/ready | Squash-merges every same-repo non-draft PR **immediately**, using `secrets.PINEBROOK_PAT` (so the push triggers the deploy), retries 6×10 s, deletes the branch. Does not wait for checks. |
| `vercel-deploy.yml` | website | push to `master`, manual | `vercel pull/build/deploy --prebuilt --prod` with `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (works on Hobby "regardless of who authored the commit"). Node 22. Queued, not cancelled. |
| `token-health.yml` | website | daily 04:17 UTC, manual | Checks the PAT belongs to `pinebrooktech`, has push, expires in >14 days; checks `VERCEL_TOKEN` against `api.vercel.com/v2/user`. |
| `ci.yml` | Accounts | every push and PR | Postgres 17 service; `npm ci`, `tsc --noEmit`, Playwright Chromium, `npm run build`, `npm run e2e` (`E2E_DATABASE_URL`). 20 min timeout. |

Merge risk: with `auto-merge.yml` + `ci.yml` in one repo, PRs merge **before** the e2e suite finishes unless `ci.yml`'s
job is a required status check in branch protection (the PUT merge then fails until green, but the workflow gives up
after 60 s). Either require the check and make auto-merge wait (`gh pr merge --auto`), or drop auto-merge. Also choose
`master` vs `main` as production branch; both `vercel.json` files gate on their own branch names.

### 1.10 Environment variables (union)

| Variable | Source | After merge |
|---|---|---|
| `QUERIES_INTAKE_SECRET` | both (`api/inquire.ts:79`, `app/api/queries/route.ts:26`) | **delete** |
| `ACCOUNTS_QUERIES_URL` | website (`api/inquire.ts:25`, default still `accounts.*`) | **delete** |
| `GOOGLE_SHEETS_ID`, `GOOGLE_SHEETS_WEBHOOK_URL` | website `.env.example` only, unused | delete |
| `AUTH_SECRET` | Accounts | keep (changing it signs everyone out) |
| `DATABASE_URL` (fallback `POSTGRES_URL`) | Accounts `lib/db.ts:5` | keep |
| `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET` | Accounts | keep; also update `neon.ts:6` allowed origins |
| `CRON_SECRET`, `APP_URL` | Accounts (`APP_URL` read only by the Neon function) | keep; `APP_URL=https://pinebrooktechnologies.com` |
| `ALERT_WEBHOOK_URL`, `UPTIME_TIMEZONE`, `UPTIME_SAVE_MINUTES`, `UPTIME_ALLOW_PRIVATE` | Accounts | keep |
| `RESEND_API_KEY`, `MAIL_FROM`, `RESEND_API_URL` (tests) | Accounts | keep |
| `SUPER_EMAILS`, `ADMIN_EMAILS`, `ROLE_SWITCH_EMAILS`, `STAFF_EMAIL_DOMAIN`, `ACCESS_BLOCKED_EMAILS` | Accounts | keep |
| `DPDP_API_URL`, `DPDP_API_AUTH_SECRET`, `DPDP_STAFF_EMAIL_DOMAIN`, `DPDP_REPORT_ORIGIN` | Accounts | keep |
| `DPDPA_GUEST_FREE_SCANS`, `DPDPA_CLIENT_DAILY_LIMIT` | Accounts `lib/dpdpa/access.ts:66` | keep. `.env.example:56` and `scripts/provision.mjs:149` still say `DPDPA_GUEST_DAILY_LIMIT` (stale name, ignored by the code) |
| `E2E_DATABASE_URL`, `E2E_ALLOW_REMOTE_DB` | tests | keep |
| `VERCEL_DEPLOYMENT_ID`, `VERCEL_GIT_COMMIT_SHA`, `BUILD_ID` → `NEXT_PUBLIC_BUILD_ID` | build | keep |
| GH secrets `PINEBROOK_PAT`, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | website CI | keep if the CLI deploy stays; `VERCEL_PROJECT_ID` must point at the surviving project |

---

## 2. Routes: collisions and mapping

### 2.1 Full table (proposed prefix `/app`)

Website routes (from `next build`; all ○ Static or ● SSG):

| Current | Kind | Final URL | Note |
|---|---|---|---|
| `/` | page | `/` | **Collides** with Accounts `app/page.tsx` (`redirect("/home")`) and `auth.ts:64` |
| `/capabilities`, `/industries`, `/mission`, `/contact`, `/privacy` | pages | unchanged | |
| `/dpdpa` | hub page | `/dpdpa` | **Collides** with Accounts `/dpdpa` (scanner) |
| `/dpdpa/readiness` | page | unchanged | Same questionnaire as Accounts `/readiness` |
| `/dpdpa/services/{consulting,implementation,governance}` | pages | unchanged | Overlaps Accounts `/services` in meaning only |
| `/dpdpa/industries`, `/dpdpa/industries/[sector]` (healthcare, bfsi, edtech, ecommerce, saas; `dynamicParams=false`) | pages | unchanged | only `bfsi` has `indexed: true` (`sectors.ts:108`) |
| `/dpdpa/organisations`, `/dpdpa/professionals`, `/dpdpa/resources` | pages (noindex) | unchanged | |
| `not-found.tsx` | 404 | marketing 404 | **Collides** with Accounts `(workspace)/[...missing]` + `(workspace)/not-found.tsx` |
| `api/inquire.ts`, `api/inquire-status.ts` | Vercel fn | `/api/inquire`, `/api/inquire-status` as route handlers | see §3.4 |
| `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/674ba5dfe2cd4eea8176b7aba2458d6e.txt`, `/og-image.jpg`, `/favicon.*`, `/images/*`, `/videos/*`, `/pinebrook*.{png,webp}` | public | unchanged | |
| `/logo.png` (1.05 MB), `/logo.webp` (59 KB, 1254 px, used in JSON-LD) | public | unchanged | **Collide** with Accounts' different files of the same name |

Accounts routes:

| Current (id.*) | Kind | Final URL | Note |
|---|---|---|---|
| `/` | redirect → `/home` | `/app` → `/app/home` | |
| `/signin` (`(standalone)`) | public page | `/app/signin` | `auth.ts:38` pages |
| `/home`, `/account`, `/audit`, `/data`, `/members`, `/organisations`, `/queries`, `/settings`, `/uptime`, `/workflow`, `/workflow/archived` | auth pages | `/app/<same>` | |
| `/dpdpa`, `/dpdpa/new`, `/dpdpa/law`, `/dpdpa/jobs/[id]`, `/dpdpa/scans/[id]` | auth pages (scanner) | `/app/dpdpa/...` | `/dpdpa` **collision** resolved by prefix |
| `/readiness` | auth page | `/app/readiness` | public counterpart `/dpdpa/readiness` |
| `/services` | auth page | `/app/services` | no path collision; do not take a public `/services` later without renaming |
| `/status` | auth page ("Service status") | `/app/status` | name is generic; if a public status page is wanted later, `/status` is free |
| `/[...missing]` | catch-all → `notFound()` | `/app/[...missing]` | **must** move under `/app` (§2.2) |
| `/logo.png` (65 KB), `/logo.webp` (6 KB, 128 px) | public | rename, e.g. `/app-logo.png`, `/app-logo.webp` | update `proxy.ts:23`, `next.config.ts:11`, `app/layout.tsx:14`, sidebar/sign-in `<img>` |
| `/api/auth/[...nextauth]` | Auth.js | `/api/auth/*` | unchanged (default basePath) |
| `/api/cron/ping` | cron (bearer `CRON_SECRET`) | unchanged | Neon function calls `APP_URL` + this |
| `/api/version` | public | unchanged | only the app layout's `UpdateToast` polls it |
| `/api/audit/export`, `/api/workflow/live`, `/api/dpdpa/scans/[id]/{evidence,pdf,report}` | authed | unchanged | in proxy matcher |
| `/api/queries` (POST), `/api/queries/status` (GET) | bearer intake secret | **delete** | replaced by in-process calls |

Every top-level website path segment and every top-level Accounts segment is otherwise disjoint. The only true path
collisions are `/`, `/dpdpa`, the 404/catch-all, `/logo.*` and `layout.tsx`.

### 2.2 Layout, not-found and catch-all

- `app/(workspace)/[...missing]/page.tsx` sits at the root URL level. Next matches specific routes first, so marketing
  pages still render, but **every unknown URL** (`/foo`) would hit it, which (with the current matcher) redirects
  signed-out visitors to sign-in and otherwise renders the workspace shell. Result: soft-404s for crawlers. Move it to
  `src/app/(app)/app/[...missing]`.
- With two root layouts there is no single layout to render a global 404. Use `src/app/global-not-found.tsx` with
  `experimental.globalNotFound: true` (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md`,
  the "multiple root layouts" case), styled as the marketing 404, or add an optional catch-all in `(marketing)` that
  calls `notFound()`. Note: the website 404 is `"use client"` with `motion` (`src/app/not-found.tsx:1`).

Target tree:

```
src/app/(marketing)/layout.tsx       ← website layout.tsx + index.css
src/app/(marketing)/page.tsx, capabilities/, dpdpa/**, ...
src/app/(app)/layout.tsx             ← Accounts app/layout.tsx + globals.css (+ robots noindex)
src/app/(app)/app/page.tsx           ← redirect("/app/home")
src/app/(app)/app/(standalone)/signin/**
src/app/(app)/app/(workspace)/**     ← incl. [...missing], not-found.tsx
src/app/api/**                       ← Accounts route handlers + inquire, inquire-status
src/app/global-not-found.tsx
src/proxy.ts, src/auth.ts
```

### 2.3 Prefix options

| Option | Verdict | Reasons |
|---|---|---|
| **`/app`** | **Recommended** | Conventional, unambiguous, no collision with any website route; one proxy matcher (`/app/:path*`); one robots rule; clean CSS boundary. Cost: 155 hard-coded path literals in 42 files (`href`, `redirect`, `revalidatePath`, `router.push`; top: `/dpdpa` 21, `/workflow` 13, `/queries` 10, `/uptime` 8, `/services` 8), plus 87 path literals in `e2e/app.test.mjs`. Mechanical; introduce `const APP = "/app"` / `appPath()` while doing it. |
| `/id` | No | Matches the old subdomain, but reads like a dynamic `[id]` segment, and the app is a workspace (workflow, uptime, scanner, queries), not just identity. |
| `/account` | No | Accounts already has `/account` ("Your account"), so you'd get `/account/account`; suggests a single profile page. |
| Keep `id.*` via host rewrite | No | Still needs an internal prefix folder, because `/dpdpa` collides. Needs host-aware rewrites on every request, which a single matcher cannot express. `revalidatePath` targets the internal path anyway. Previews (`*.vercel.app`) and localhost cannot tell hosts apart. Goes against "one app on the apex". |

Old hosts: in `vercel.json` add `redirects` with `has: [{type:"host", value:"id.pinebrooktechnologies.com"}]` (and
`accounts.*`) → `https://pinebrooktechnologies.com/app/:path*`, 308. Caveat: **fetch drops `Authorization` on a
cross-origin redirect**, so a bearer caller following the redirect gets 401. Update the Neon function's `APP_URL`
before cutover (`/api/cron/ping`). Related existing risk: `api/inquire.ts:25` defaults to `accounts.*`. If Vercel's
`ACCOUNTS_QUERIES_URL` is unset and `accounts.*` already redirects to `id.*`, the website forms are failing today. Check this.

---

## 3. Duplication map

### 3.1 Components

| Concept | website | Accounts | Keep / delete / how |
|---|---|---|---|
| Button | `src/components/Button.tsx` (forwardRef, `cn`, variants primary/secondary/outline, sizes default/sm/lg, `withArrow`; Tailwind, navy glow) used by 6 files | `components/Button.tsx` (variants primary/cta/outline/ghost, sizes md/lg, `iconRight`; `.pb-btn*` neumorphic classes `globals.css:25-41`) used by 20 files | Keep **Accounts' API and look** as the design-system button. Port its `.pb-btn` recipe into the marketing CSS as a component class (or Tailwind `@utility`) built from the tokens; add `forwardRef`/`asChild`-less link variant. Delete website Button. The paths collide (`components/Button.tsx`), so Accounts components go to `src/components/app/` or website's to `src/components/site/`. |
| CTA button string | `dpdpa/styles.ts:1` `ctaBtn` (15 uses), duplicated in `DpdpaBand.tsx:9`, `ReadinessCheck.tsx:51-52` `ghostBtn`/`primaryBtn` copies | `.pb-btn--cta` | Delete `styles.ts` and the copies; use Button `variant="cta"`. |
| SectionHeading | none (headings inline, `dpdpa/ui.tsx:18-20` `h2`/`h3`/`lede` strings, `Hero`) | `components/SectionHeading.tsx`, **0 importers** (dead) | Promote SectionHeading to the shared heading for marketing (`title`/`accent`/`lead` = website `Hero title/em/HeroLede` pattern); replace `ui.tsx` heading strings. |
| Toast | `Toast.tsx` (enquiry success, via `InquiryModalContext`) | `UpdateToast.tsx` (new-build notice, polls `/api/version`) | Different jobs, keep both, restyle website Toast with glass tokens. `UpdateToast` stays app-only. |
| ConsentNotice | `ConsentNotice.tsx` (`DATA_CONTACT`, `RETENTION = "90 days"`), 8 importers | none (in-app forms are behind sign-in) | Keep website's. Single-source `RETENTION` from `lib/queries.ts:290` `WEBSITE_RETENTION_DAYS = 90`. |
| LeadForm | `dpdpa/LeadForm.tsx` (email-only lead → `/api/inquire` `kind:"lead"`) | `HelpRequest.tsx` (authed "Connect"/help → server actions) | Keep both (public vs signed-in). Point LeadForm at the internal intake. |
| Service cards | `ExecutionGap.tsx:20-75` `cards` (9 cards + lucide icons + modal form) and `DpdpaBand.tsx:14-18` | `components/Services.tsx` `ServiceTiles` from `lib/services/catalogue.ts` | Single data source (§3.3); separate presentational components (marketing grid vs app tiles). |
| Status of a request | `dpdpa/SendResults.tsx` (`TrackedRequest`, localStorage `pb_readiness_request`) | `HelpRequest.tsx` `RequestStatus` | Keep both UIs; same backend (`trackedQuery`). |
| Dead code | `Tabs.tsx`, `Magnetic.tsx` (0 importers), `.glass-panel` (unused), `metadata.json` (AI Studio leftover) | `SectionHeading.tsx` (0 importers, but promote it), duplicated rule `globals.css:116-117` | Delete (except SectionHeading). |

### 3.2 Readiness logic: website `ReadinessCheck.tsx` + `lib/dpdpa.ts` vs Accounts `lib/dpdpa/readiness.ts` + `lib/services/catalogue.ts`

- **Data: byte-identical.** Website `AREAS` (`ReadinessCheck.tsx:18-29`) vs `READINESS_AREAS` (`catalogue.ts:92-174`):
  same 10 areas in the same order, same names, weights (8, 14, 8, 10, 10, 16, 10, 6, 8, 10 = 100), 21 questions
  word for word, same fixes, the same children-only area. Checked by script.
- **Intake:** same `SECTORS` and `SIZES` (`ReadinessCheck.tsx:37-42` = `readiness.ts:12-18`). Website asks
  organisation name, person, email, kids. Accounts asks website URL, organisation, kids (`readiness/actions.ts:35-45`).
- **Scoring: same model, small differences.**
  - Points Yes 2 / Partly 1 / No 0 / Not sure 0 in both (website stores Not sure as -1 and clamps, `:31-36`, `:67-68`).
  - Bands: website R <40, A <70, G (`:45`). Accounts `work` <40, `mostly` <70, `ok` (`readiness.ts:65`), plus `ask`
    (all Not sure) and `none` (unanswered), and the worse-of-scan band for legacy checks (`:35-43`, `:84-92`).
  - Overall: website weights the *unrounded* area % (`:57-76`). Accounts weights `Math.round`ed area %
    (`readiness.ts:114-127`), so scores can differ by ±1.
  - Children default: website includes the area only if ticked (`kids: false` default, `:81`). Accounts includes it
    unless `kids === "no"` (`readiness.ts:49-51`, legacy). Both force an explicit answer on new checks.
  - Website adds top gaps sorted by `weight × (2 − v)` and a 90-day roadmap. Accounts gives levels by role
    (`readiness.ts:105-106`).
- **Merge:** keep `catalogue.ts` (data) + `readiness.ts` (scoring); export a pure `scoreAnswers()` that both use (take
  website's unrounded math or Accounts' and state it once); `ReadinessCheck.tsx` keeps its UI and imports the data.
  Delete website `AREAS`/`OPTS`/`SECTORS`/`SIZES`/`rag`/`score` (`ReadinessCheck.tsx:16-76`).
- Website `src/lib/dpdpa.ts` is **SEO helpers** (`dpdpaMetadata`, `breadcrumbLd`, `serviceLd`, `faqLd`, `fit`,
  `DPDPA_DEADLINE`), not readiness logic. It coexists with Accounts' `lib/dpdpa/` directory (file `dpdpa.ts` + dir
  `dpdpa/` both resolve), but rename it (e.g. `src/lib/seo.ts`) to avoid confusion. `SITE` is defined twice
  (`lib/dpdpa.ts:3`, `catalogue.ts:6`). Keep one. `DPDPA_DEADLINE` 2027-05-13 is also hard-coded in Accounts
  report copy (README "Days left to 13 May 2027").

### 3.3 Data: services catalogue vs website solutions

`ExecutionGap.tsx:20-75` `cards[0..8]` and `catalogue.ts` `SOLUTIONS[0..8]` match exactly (title, description, solution;
verified). Accounts adds a 10th (DPDPA Compliance, `catalogue.ts:79-86`) mirroring `DpdpaBand.tsx:14-18`. Icons
differ: lucide components vs SVG path strings. **Keep `catalogue.ts`** as the single source with an icon *key*;
ExecutionGap maps key → lucide icon, ServiceTiles key → path. Delete the array in ExecutionGap and the "copied from
pinebrooktech/website, update together" comments (`catalogue.ts:1-4`, README §Services).

### 3.4 Forms: HTTP hop becomes an in-process call

Today: browser → `POST /api/inquire` (website Vercel fn validates, `api/inquire.ts:52-103`) → `POST
https://accounts…/api/queries` with `Authorization: Bearer QUERIES_INTAKE_SECRET` (`:106-111`) → Accounts
`authorised()` (`route.ts:25-31`), `clean()`, field mapping (`FIELDS`), `addQuery({source:"website", tracked:true,
requested: form==="readiness-booking"})`, audit `queries.received`, `purgeIfDue()` → `{ref, track}`. Status:
browser → `/api/inquire-status` → `GET …/api/queries/status` → `trackedQuery()`.

Callers: `ContactSection.tsx:148`, `InquiryModal.tsx:288`, `ExecutionGap.tsx:187`, `dpdpa/LeadForm.tsx:53`,
`dpdpa/SendResults.tsx:42,132`.

Merged: `src/app/api/inquire/route.ts` = website validation + Accounts `clean()`/mapping + `addQuery()` + `record()`
+ `purgeIfDue()`; return the same `{success, ref, track}` so the five client callers do not change.
`src/app/api/inquire-status/route.ts` = `trackedQuery()` and the same response. Server actions would also work but
change all five callers. **Delete:** `api/inquire.ts`, `api/inquire-status.ts`, `app/api/queries/route.ts`,
`app/api/queries/status/route.ts`, both `authorised()` copies, `api/queries` in `proxy.ts:23`, the env vars (§1.10),
and rewrite `e2e/app.test.mjs:844-861` against `/api/inquire`. Keep the 64 KB limit (`route.ts:11`). Nothing
rate-limits the public intake today (Accounts limits signed-in requests to 10/day). Consider a per-IP limit when the
secret goes away.

### 3.5 Tokens

| File | What | Decision |
|---|---|---|
| website `src/index.css:3-99` `@theme` | `--color-brand-*` (navy `#0b1326`…), `--color-lt-*` (light `#fbfcfe`…), fonts, keyframes | Replace colour values with `@theme inline { --color-brand-surface: var(--brand-surface); --color-lt-surface: var(--lt-surface); … }` so existing utilities (`bg-lt-surface`, `text-brand-text`) resolve to slate. Keep keyframes. |
| Accounts `app/tokens.css` | slate scale, glass/neu recipes, spacing/radius/type, light/dark scopes via `data-theme`, reduced-transparency fallback | **Single source of truth.** Move to `src/styles/tokens.css`, import from both layouts (it only declares custom properties, so it is safe unlayered). |
| website `src/components/dpdpa/styles.ts` | one string, `ctaBtn` (flat `#0066D6`) | Delete (→ Button `cta`). |
| website `src/components/dpdpa/ui.tsx:10-23` | second hard-coded palette (`#f8fafd`, `#eaf0f9`, `#d9e2f1`, `#bfcee9`, `#374662`, `#0a55ad`, `#4fc3f0`) | Replace with token utilities. |

---

## 4. Design-scheme gap

**Finding: no website page or component uses the Accounts glass/slate/neumorphic scheme.** `/dpdpa` does not
either: `styles.ts` is one flat button string, and `ui.tsx` uses a light-band palette (white cards on `#f8fafd`,
`#eaf0f9` alt bands, `#0b1326` dark CTA bands, `#0066D6` action). The website's `backdrop-blur` (Navbar pill, modal
scrims, Toast, 404 card) is generic blur, not the token recipe (`--surface-raised` + `--shadow-glass` +
`--glass-filter`). Hard-coded colour: 496 arbitrary `[#…]` classes, 44 distinct, top `#0066d6` ×102, `#0b1326` ×99,
`#374662` ×76.

Two older schemes in use:

- **Navy dark** (`brand-*`, `#0b1326`/`#060e20`/`#0c0f17`): home page sections and overlays.
- **Light band** (`lt-*` tokens or hex `#f8fafd`/`#eaf0f9`/`#fbfcfe`): capabilities, industries, mission, contact,
  privacy, all of `/dpdpa`, Navbar.

Components to restyle (hex occurrences in brackets):

| Scheme | Components |
|---|---|
| Navy dark (home `/`) | `Hero` (6), `Statistics` (3), `ExecutionGap` (11, 37 `brand-*`, plus solution modal), `Comparison` (14), `AIProductivity` (29) + `OrbitingCircles`, `LeadOffer` (16), `DpdpaBand` (14), `CaseStudies` (12) |
| Global chrome | `Navbar` (31, white glass pill + dark mega-menus), `Footer` (24), `InquiryModal` (4, 27 `brand-*`), `ScaleOperationsBot` (8), `Toast` (1), `Button` (6 `brand-*`), `src/app/not-found.tsx` (navy glass card) |
| Light band (lt-* tokens) | `CorePillars`, `Industries`, `Story`, `ContactSection` (47 `lt-*`), `CrossNav`, `ConsentNotice` (light + dark tones) |
| Light band (/dpdpa, hex) | `dpdpa/ui.tsx` (37: `Page`, `Hero`, `Band`, `Steps`, `NumberedRows`, `CheckRows`, `Faq`, `CtaBand`, `FormBand`), `DpdpaHub` (58), `ReadinessCheck` (58), `SendResults` (20), `RoleExplorer` (15), `OrgExplorer` (10), `FaqRow` (5), `LeadForm` (5, dark inputs `#131b30`), `MoreDetail` (3), `Cta` (2), `styles.ts` |
| Pages with inline hex | `src/app/privacy/page.tsx` (59), `dpdpa/resources` (6), `dpdpa/organisations`, `dpdpa/professionals`, `dpdpa/industries/[sector]`, `dpdpa/services/implementation` |
| No visual change | `Reveal`, `SmoothScroll`, `Magnetic`/`Tabs` (dead) |

Order: tokens bridge (§3.5) → Button/SectionHeading/glass card → chrome (Navbar, Footer, modal, toast) → `dpdpa/ui.tsx`
(fixes most of `/dpdpa` in one file) → home sections. Mapping 60/30/10: glass = cards, panels, nav, modal; slate =
page bands (replace navy and `#eaf0f9`); neumorphism = buttons, fields, the readiness option buttons and step rail only.

---

## 5. Security and ops

### 5.1 Secrets no longer needed
`QUERIES_INTAKE_SECRET` (both projects), `ACCOUNTS_QUERIES_URL`, the `GOOGLE_SHEETS_*` placeholders. Rotate nothing
else. `AUTH_SECRET` and `CRON_SECRET` must be **copied unchanged** into the surviving Vercel project
(`scripts/provision.mjs` notes it never rotates them).

### 5.2 Auth.js cookie when moving from `id.*` to the apex
- Auth.js v5 sets `__Secure-authjs.session-token` host-only (no `Domain`), `Path=/`, JWT strategy, 400-day maxAge
  (`auth.ts:41`). A cookie set on `id.*` is never sent to the apex, so **all sessions end once**. Sign-in is an emailed
  code (`lib/signin.ts`) and the email has no links (`lib/signin-email.ts`), so nothing else breaks. Accept it.
- Do **not** set `Domain=.pinebrooktechnologies.com`: it would hand the session to every subdomain.
- On the apex with `Path=/`, the cookie also rides on every marketing request. That is harmless for static pages,
  but `proxy.ts:4-19` strip logic and Auth.js must never run there (matcher, §1.8). Optional hardening: Auth.js
  `basePath: "/app/api/auth"` + cookie `path: "/app"`, which keeps the session cookie off marketing and `/api/*`
  entirely (the authed APIs would then need to move under `/app/api` too).
- `trustHost: true` (`auth.ts:42`): fine behind Vercel. With 308s from old hosts, Auth.js only ever sees the apex.
- Sidebar state is `localStorage("sidebar")` (`components/Sidebar.tsx:134`) and does not migrate across origins. Trivial.

### 5.3 CSP / headers
Neither project sends CSP, HSTS, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` or `X-Content-Type-Options`.
The only CSP is the sandbox on scan evidence (`app/api/dpdpa/scans/[id]/evidence/route.ts:22`). Inline scripts exist on
both sides (website JSON-LD in layout and dpdpa pages; Accounts `BOOT_SCRIPT`), so a strict CSP needs nonces or hashes.
Minimum in `next.config.ts` `headers()`: `/app/:path*` → `X-Frame-Options: DENY` (admin screens are clickjackable
today), `X-Robots-Tag: noindex`, `Referrer-Policy: same-origin`; site-wide `X-Content-Type-Options: nosniff`, HSTS.

### 5.4 robots / sitemap / llms.txt
`public/robots.txt` disallows `/api/` for 12 user agents. Add `Disallow: /app/` to each. `public/sitemap.xml` (13
URLs) and `public/llms.txt` list no app routes. Keep it that way. Add `metadata.robots = { index: false, follow:
false }` in the `(app)` layout (Accounts has none today; its `/signin` is indexable on `id.*`). TODO.md §2 mentions a
`sitemap.ts` that does not exist; the sitemap is the static XML.

### 5.5 Losing `output: 'export'`: SEO
Confirmed by build: every marketing route is ○ Static or ● SSG (`[sector]` via `generateStaticParams`,
`dynamicParams = false`). Dynamic API scan of `src/`: no `cookies()`, `headers()`, `searchParams` props, `draftMode`,
`connection()` or server `fetch`. `window.location`/`URLSearchParams`/`localStorage` only in client components
(`OrgExplorer.tsx:55`, `RoleExplorer.tsx:77`, `SendResults.tsx:26`, `InquiryModalContext.tsx:37`). Pages stay static on
Vercel's CDN with the same URLs, so there is no SEO loss, as long as:
(1) the marketing layout never calls `auth()`/`cookies()` (for example a "Signed in as" badge in Navbar; do it
client-side via `/api/auth/session` or not at all), otherwise every page turns dynamic;
(2) proxy never matches marketing paths;
(3) the `[...missing]` catch-all leaves the root (§2.2).
Optionally add `export const dynamic = "error"` to the marketing layout to fail the build on regressions.

### 5.6 Cron / uptime
`neon.ts` schedules `functions/uptime.ts` every 5 min (`neon.ts:20-22`). It calls `APP_URL/api/cron/ping` with
`CRON_SECRET` (`functions/uptime.ts:15-18`). The route also purges website enquiries daily at 21:00 UTC
(`app/api/cron/ping/route.ts:26-29`). After the move: set the Neon function's `APP_URL` to the apex **before**
redirecting `id.*` (the 308 would strip the bearer, §2.3), and keep `api/cron` out of the proxy. Uptime monitors are
rows in the database: any monitor that targets `id.*`/`accounts.*` URLs will start reporting redirects. Review them.
`maxDuration = 60` on the ping route fits Hobby.

### 5.7 Neon
`DATABASE_URL` pooled via `attachDatabasePool` (`lib/db.ts`). Tables are created on first use, so there is no migration
for the merge. `neon.ts:6` realtime `allowedOrigins` lists only `https://accounts.pinebrooktechnologies.com` and
localhost. It is already wrong for `id.*` (the workflow board falls back to 15 s polling there). Set it to
`https://pinebrooktechnologies.com`, then `neon deploy`. Region `aws-ap-southeast-1` ↔ Vercel `sin1`. Other stale
`accounts.*` references: `app/layout.tsx:11`, `scripts/provision.mjs:3,20`, `.env.example` `APP_URL`,
`scripts/check-brotli.mjs:4`, README l.4/388.

---

## 6. Accounts git history

`git -C /home/user/Accounts log --oneline --first-parent main` (33 entries):

```
96b6cfb Merge pull request #19 from pinebrooktech/dev/admiring-johnson-v2i8gg
ff88c33 Readiness without limits (guest partial, client full, team audit), guest free scans, de-duplicated UI and clearer labels
f136fbf Scan page: percentage progress bar that fills while a scan runs
c85d0e0 Landing page preview and carousel, guest free scans, client Home grid
cc64188 Testimonial wording: full DPDPA check and HIS fixes for Uttara Care Hospital
14e3db6 Sign-in testimonial: Uttara Care Hospital, Pauri (DPDPA compliance client)
d869e7c Pin Readiness on for every role; light sign-in page with testimonial carousel
ecfbf72 Merge pull request #18 …   ce9dfd7 #17   9764ac4 #16   d78a6d7 #15   97768a0 #14   8f2ed3f #13
da29ae9 #12   43390d2 #11   cc3d326 #10   b34c945 #9   e2c64fb #8   3c2ea27 #7   fb3999a #6   b0af756 #5   2f90550 #4
89feb5c Merge dev: say sign-in is not set up when AUTH_SECRET is missing
f8b1134 #3   d524560 #2   f248bee #1
4583d15 Remove the Vercel cron; an external scheduler calls /api/cron/ping
306d925 Polish the live screens with an unslop pass
ddcd6e8 Connect the dashboard to live data, add an end-to-end suite, CI and provisioning
4e99b59 Add the delivery workflow board for pinebrooktechnologies.com staff
4fdeeb4 Add a serverless HTTP uptime monitor and live status page
0f1a591 Collapse the workspace sidebar behind a menu on small screens
940591c Build PineBrook Accounts in Next.js with Google sign-in
```

- Totals on `main`: **69 commits = 21 merge + 48 non-merge**. First-parent: 33 = 20 merges (PRs #1-#19 + one
  "Merge dev") + 13 direct commits on main (the first 7, and 6 committed on main between #18 and #19). One more merge
  (`ffa1fec`, a branch sync) is off the first-parent line. History runs 2026-11-13 → 2026-12-03.
- Paths ever touched: 170. 23 no longer exist at HEAD (e.g. `app/(standalone)/status`, `…/portal`, `…/access`,
  `app/(workspace)/{billing,customers,mcp,issues,connectors,…}`, `components/uptime/*`, `components/Stat.tsx`,
  `e2e/fake-google.mjs`). A history-preserving import must map these too.

**Root-level collisions with website** (commits touching each):

| Accounts path | website counterpart | commits |
|---|---|---|
| `package.json` / `package-lock.json` | same names | 5 / 4 |
| `README.md` | same name | 29 |
| `tsconfig.json` | same name | 1 |
| `.gitignore` | same name (different rules; website ignores `*.txt` except two files, `docs/*`, `new/*`) | 2 |
| `vercel.json` | same name | 4 |
| `next.config.ts` | `next.config.mjs` (different name, same role) | 3 |
| `.env.example` | same name | 15 |
| `.github/workflows/ci.yml` | `.github/workflows/` (no file-name clash with auto-merge/vercel-deploy/token-health) | 1 |
| `public/logo.png`, `public/logo.webp` | **same names, different files** | 1 / 1 |
| `auth.ts`, `proxy.ts`, `neon.ts`, `functions/`, `scripts/`, `e2e/`, `.claude/` | none in website | 8 / 7 / 1 / … |

Website has `AGENTS.md`, `TODO.md`, `metadata.json`, `postcss.config.js`, `bun.lock` with no Accounts counterpart.

**Do Accounts commits touch paths outside the eventual target dirs?** Yes. With the target layout (Accounts code under
`src/app/(app)/app/**`, `src/app/api/**`, `src/components/app/**`, `src/lib/**`, `src/{auth,proxy}.ts`, plus
`e2e/`, `scripts/`, `functions/`, `neon.ts`, `.claude/` at root), only **16 of 48** non-merge commits touch nothing but
`app/ components/ lib/ e2e/ scripts/ functions/ .claude/ auth.ts proxy.ts neon.ts`. The other 32 touch at least one
shared root file above (mostly README and `.env.example`). Practical consequence: import the history with
`git filter-repo` path renames into a sub-tree (`--path-rename app/:src/app/(app)/app/`,
`components/:src/components/app/`, `README.md:docs/accounts/README.md`, `package.json:docs/accounts/package.json`, …),
then merge with `--allow-unrelated-histories` and hand-merge the root files in one commit. A plain subtree into
`accounts/` keeps history but leaves every root file to reconcile. Note: `app/api/*` must move to `src/app/api/*`, not
under `(app)/app/`, so the rename needs a specific rule for `app/api/` before the general `app/` rule. Accounts'
`lib/` merges into website `src/lib/` with no file clashes (website has `countries.ts`, `dpdpa.ts`, `utils.ts`;
Accounts has no files with those names, only the `dpdpa/` directory).
