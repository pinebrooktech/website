# UX inventory: pinebrooktechnologies.com and id.pinebrooktechnologies.com

Crawled live on 2026-12-03 with Playwright Chromium at 1440x900 and iPhone 13 (390x664), `reducedMotion: reduce`
(GSAP ScrollSmoother otherwise blanks full-page captures). No form was submitted. Screenshots and raw data
(`crawl.json`, `links.json`, `probe.json`, `sections.txt`) were captured in the planning session's scratchpad; the crawl
scripts are re-runnable by the QA agent (see `../PROMPTS.md`, agent Q).

## 1. Sitemap today

Website (all 200): `/`, `/capabilities`, `/industries`, `/mission`, `/contact`, `/privacy`, `/dpdpa`,
`/dpdpa/readiness`, `/dpdpa/services/{consulting,implementation,governance}`, `/dpdpa/industries`,
`/dpdpa/industries/{healthcare,bfsi,edtech,ecommerce,saas}`, `/dpdpa/organisations`, `/dpdpa/professionals`,
`/dpdpa/resources`, and a 404 ("Looks like you're off-grid.", status 404 but `<title>` is the home title).
No `/terms` (footer link is `#`). No sign-in entry anywhere.

id (signed out): `/signin` is the only public page. Every other path, made-up ones included, answers
`307 → /signin?callbackUrl=…`, so a signed-out visitor never sees a 404. Behind sign-in: `/home`, `/readiness`,
`/services`, `/dpdpa` (+ `/new`, `/scans/[id]`, `/jobs/[id]`, `/law`), `/queries`, `/workflow` (+ `/archived`),
`/organisations`, `/members`, `/data`, `/audit`, `/uptime`, `/status`, `/account`, `/settings`.

## 2. Navigation

Website desktop: fixed transparent header, logo on a white plate, five triggers that are also links and open mega
panels, **Get in Touch** on the right.

```
Capabilities → /capabilities : Digital Advisory (#advisory) · Global Capability Centre (#gcc) · Productivity Engineering (#productivity)
DPDPA        → /dpdpa        : SERVICES Readiness assessment · Consulting · Implementation · Governance
                               EXPLORE  Industries (/dpdpa/industries) · For organisations · For professionals · FAQ and glossary
Industries   → /industries   : Healthcare Analytics · Global Manufacturing · Pharma Distribution · Global Mid-market (#anchors)
Mission      → /mission      : How we close the gap · Leadership
Contact      → /contact      : Contact us · Privacy
[Get in Touch] → inquiry pop-up
```

- After 50px of scroll the header becomes a centred floating pill (white/90, `backdrop-blur-lg`) with a Home icon and
  the five triggers but **no Get in Touch**; a bottom-right **Connect** FAB appears instead.
- Menu text is white on `/`, `/industries`, `/mission`, 404 and `#0b1326` elsewhere.
- Two different "Industries" items: top-level `/industries` and DPDPA's `/dpdpa/industries`.

Website mobile: hamburger opens a full-screen `#fbfcfe` menu listing 5 parents at 30px with all 24 children at 18px,
then Get in Touch. After scroll a floating round hamburger replaces the header.

Footer: SOLUTIONS (Managed Operations, AI & Automation, Digital Advisory all → `/#solutions`; DPDPA Compliance →
`/dpdpa`; Global Delivery → `/mission`), COMPANY (Capabilities, Industries, Mission, Contact), Visit-us card,
bottom row with **Facebook `#`** and **Terms of Service `#`**.

id `/signin`: no nav, no footer, logo not a link, "Trouble signing in?" mailto, a bottom-right "SOC 2 · ISO 27001
Audited hosting" panel.

**Website ↔ id: no path in either direction.** Zero links to id.* on any page, menu, footer or button, and none back.

## 3. CTA and button inventory

Variants: P = solid `#0066D6`, S = outline, G = id gradient (`linear-gradient(160deg,#2a8cf0,#0066d6 52%,#0057b8)`,
1px white/24 border, `5px 6px 14px rgba(0,60,140,.34), -4px -4px 10px #fff`), T = text link with arrow.

| Page | Text | Target | Variant / radius / height | Flag |
|---|---|---|---|---|
| all, header | Get in Touch | inquiry pop-up | P / 8 / 40 | A |
| all, mobile menu | Get in Touch | pop-up | P full width | A, **unreachable** (§6.1) |
| all, scrolled | Connect (FAB) | small panel | P full / 46 | A; accessible name "Find your delivery bottlenecks" |
| Connect panel | Book a discovery call | pop-up("Discovery call") | P / 12 | B |
| Connect panel | Send a written inquiry instead | pop-up | text | A |
| `/` hero | Find your delivery bottleneck | pop-up("Discovery call") | P / 10 / 56 | B |
| `/` hero | DPDPA readiness check → | /dpdpa/readiness | T | C |
| `/` DPDPA band | Take the readiness assessment | /dpdpa/readiness | P / 10 / 66 (92 on mobile, wraps) | C |
| `/` DPDPA band | DPDPA services | /dpdpa | S / 10 / 66 | |
| `/` 9 problem cards | EXPLORE SOLUTION › | panel with a third form, button **Submit** | dark card | A |
| `/` lead offer | Let's Build Together | pop-up | P / 10 / 48 | A |
| /contact | Schedule Discovery Call | pop-up over a page that already has a form | P / 12 / 56 | B |
| /contact form | Submit Inquiry | own form | P / 12 / 56 | A |
| Inquiry pop-up | Send Message | submit | P / 8 / 52 on dark `#0c0f17` | A |
| Challenge panel | Submit | submit | P on dark | A |
| /dpdpa hero | Start quick readiness check | /dpdpa/readiness | P / 10 / 64 | C |
| /dpdpa body | Start the readiness assessment | /dpdpa/readiness | P | C, adjacent to the next one |
| /dpdpa closing band | Start quick readiness check | /dpdpa/readiness | P | C, repeats hero |
| /dpdpa | sector chips (6) | /dpdpa/industries/* | full radius, 46 | |
| /dpdpa | role cards (4) | /dpdpa/professionals?role= | **12px** radius, 54 | shape differs from neighbours |
| /dpdpa/readiness | Start the assessment | in-page | P / 10 / 64 | C |
| /dpdpa/resources | More detail | expands | text, **20px tall** | small target |
| /dpdpa/resources | Start the readiness check | /dpdpa/readiness | P | C |
| consulting, organisations | Request a scoped readiness audit | pop-up | P | D |
| implementation | Talk to a privacy engineer | pop-up | P | A |
| governance | Set up your governance plan | pop-up | P | A |
| /dpdpa/industries | Enquire about your sector | pop-up | T, 29px | A |
| /dpdpa/industries | Get your sector checklist | **pop-up** | P | E |
| /dpdpa/industries/healthcare | Get the healthcare checklist | inline email form | P | E |
| /dpdpa/professionals | Get the role guide | inline email form | P | |
| 404 | Back to Home | / | P / 8 / 48 | |
| id /signin | Email Me a Code | submit | G / 8 / 48 | |
| id /signin | 9 service tabs | carousel | 51 desktop, **34–36 mobile** | copies the website's 9 problems |
| id /signin | "Scan" pill in preview | nothing | looks like P | looks clickable |
| id /signin | testimonial ‹ › and dots | carousel | 36 / 24 | small targets |

Flags. **A**: one intent ("contact us") under 9 labels feeding 3 different forms (dark pop-up without a message
field; light /contact form with a textarea; dark challenge panel with a native country `<select>` and UPPERCASE
labels). **B**: three "call" labels, all open the same written form; no scheduling exists. **C**: six labels for
the self-check on the website, a seventh on id ("Check your DPDP Readiness") for a different product (the scan).
**D**: "scoped readiness audit" sounds like the self-check but opens contact. **E**: "Get … checklist" does two
different things. Primary buttons use radius 8/10/12/full and heights 40/48/52/56/64/66.

## 4. Visual schemes (computed at 1440px)

| | Website, non-DPDPA | Website `/dpdpa/**` | id `/signin` |
|---|---|---|---|
| Theme | Mixed: `/` dark `#060e20` hero → white stats → dark `#0b1326` ×2 → light `#eef3fb`/`#fbfcfe`; dark photo heroes on /industries, /mission | Light editorial: `#f8fafd` / `#eaf0f9` bands, dark `#0b1326` closing CTA band | Light glass: body `#f1f5f9` + `radial-gradient(832px 608px at 8% -8%, rgba(74,163,255,.32), transparent)` |
| Text main / muted | `#0b1326` / `#3a4660`; on dark `#fff` / `#c4cfe2` | `#0b1326` / `#374662` | `#0f172a` / `#475569` (slate 900/600) |
| Primary | `#0066D6`, hover `#0053b0` | `#0066D6`, hover `#0a55ad` | `#0066D6` as gradient |
| Surfaces | flat white / `#eef3fb` cards, 1px border, no shadow, 16–24px radius; generic blur only on header plate, scrolled pill, modal scrim; modals dark `#0c0f17` even over light pages | flat white cards, 1px border, 20–24px radius, numbered rules, no shadows | glass card: `rgba(255,255,255,.34)` + 145° white gradient, `blur(22px) saturate(1.7)`, 24px radius, inset highlights, `0 18px 38px -18px rgba(15,23,42,.3)`; neumorphic field `#e6ecf5`, 8px radius, 48px, inset `3px 3px 7px rgba(100,116,139,.36), -3px -3px 7px #fff` |
| Fonts rendered | **only Newsreader 500 italic**; everything else falls back to `ui-sans-serif` | same; Newsreader italic accent words | Inter 400/500/600, Space Grotesk 700, JetBrains Mono 500 |
| H1 | `/` 74.9px w700 UPPERCASE −1.5px; others 60px w700 | 96px w500 −2.4px (sub-pages 84px), second line Newsreader italic `#0066d6` | 44px Space Grotesk 700 |
| Spacing | 96–128px section padding, 1280px max | 96–112px, 192px above hero, 1200px max | card padding 36/40, gap 20 |
| Button radius | 8 / 10 / 12 / full | 10; chips full or 12 | 8 |

Only `#0066D6` and the logo are shared across the three.

## 5. Content duplicated between the sites

| Content | Website | id | Note |
|---|---|---|---|
| 9 problems (High IT Costs … Execution Bottlenecks) | home grid, `src/components/ExecutionGap.tsx` | sign-in reel, `lib/services/catalogue.ts` `SOLUTIONS` | word for word; catalogue has a 10th, DPDPA Compliance |
| 10 readiness areas, 21 questions | `/dpdpa/readiness`, `ReadinessCheck.tsx`, browser only | `READINESS_AREAS`, signed-in `/readiness`; sign-in preview shows 5 | built twice; "DPDPA" vs "DPDP" |
| Readiness pitch | "a score, your top gaps and a 90-day roadmap" | "Check your DPDP Readiness" / "3 website scans are free" | two products, near-identical headlines |
| DPDPA explanations | /dpdpa, /resources, /organisations, /professionals | `/dpdpa/law` "What we check" | id copy hidden behind sign-in |
| Testimonials | none | Uttara Care Hospital, ISSA Foundation | only on sign-in |
| Trust claims | address, data-protection contact | SOC 2 / ISO 27001 hosting badge | not on website |
| Lead capture | pop-up, /contact, challenge panel, checklist/guide forms, SendResults → Accounts Queries | not visible signed out | website feeds Accounts but never links to it |

## 6. UX defects found (fix during the migration)

1. Mobile menu: `fixed; inset:0`, content 1310px in a 664px viewport, no scroll. Get in Touch (y=1262) and the last
   7 links are unreachable.
2. Connect FAB and the open mobile menu are both `z-50`; the FAB and its popover cover menu links.
3. Fonts: `--font-sans` is defined on `:root` as `var(--font-inter)`, which only exists on `<body>`; all text falls
   back to `ui-sans-serif`. 4 preloaded font files go unused.
4. `/privacy`: 4 mailto links have `href="mailto:function(){throw Error("Attempted to call DATA_CONTACT() from the server…")}"`
   (a server/client boundary bug). Footer copy of the same link works.
5. Footer Facebook and Terms of Service are `#`.
6. No link between website and id.
7. No real scheduling behind "call" CTAs.
8. Three inquiry forms with different themes, fields, country pickers and labels; pop-up `*` fields are not
   `required`; /contact opens the pop-up over its own form.
9. Connect FAB label, accessible name and panel title disagree.
10. Scrolled desktop nav drops the primary CTA.
11. `/dpdpa`: three CTAs to one URL, two in adjacent sections; "quick … in a minute" vs "about 20 questions".
12. Naming: two "Industries"; "Get your sector checklist" opens contact.
13. Looks clickable but is not: id "Scan" pill, /dpdpa/professionals Guides cards; 4 key-term chips go to one URL.
14. Small mobile targets: id service tabs 34–36px, testimonial arrows 36px / dots 24px, "More detail" 20px,
    "Enquire about your sector" 29px; home DPDPA CTA wraps to 92px.
15. id sign-in on mobile: testimonial truncated, headline below the card, faded reel tiles.
16. Theme flips per page; header text colour changes by page; footer always light; dark modals over light pages.
17. Website 404 keeps the home `<title>`; id has no signed-out 404.
18. Footer "Solutions" anchors disagree with the menu.
19. No JavaScript errors on either site.
