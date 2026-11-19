# PineBrook

The pinebrooktechnologies.com website: a static Next.js export (`output: 'export'`) with one Vercel
function, `api/inquire.ts`.

## Forms

Every form on the site (contact, the enquiry modal, solution cards, DPDPA guide requests and call
requests from the readiness check) posts to `/api/inquire`. That function checks the fields and the
consent box and sends the enquiry to PineBrook Accounts, where the team reads it under Queries
(`POST https://accounts.pinebrooktechnologies.com/api/queries`). Nothing else receives it: no
spreadsheet, email service or other third party. The readiness check's answers stay in the browser
unless the visitor sends them with a call request.

| Variable | Purpose |
| --- | --- |
| `QUERIES_INTAKE_SECRET` | Required. The same value as `QUERIES_INTAKE_SECRET` on Accounts. Server only, never in browser code |
| `ACCOUNTS_QUERIES_URL` | Optional. Default `https://accounts.pinebrooktechnologies.com/api/queries` |

Accounts deletes website enquiries 90 days after they arrive, as the privacy notice promises.

**Readiness check:** the dashboard's "Send my results to PineBrook" is one click (the email comes from
the intake, or is asked once). It sends the answers and scores through `/api/inquire`, and keeps the
reference and tracking token Accounts returns in this browser. The visitor sees the request's status
and the team's reply on the readiness page, fetched through `api/inquire-status.ts`, which asks
Accounts with the shared secret. The team sees the same enquiry, marked "Help requested", in Queries.

## Third parties

None receive visitor data. There is no analytics, Speed Insights, embedded map or calendar widget;
"Get directions" is a plain link, and call requests use the enquiry form. Fonts are bundled at build
time by `next/font`.
