import Link from "next/link";
import { Button } from "@/components/Button";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Denied, Flash, Page } from "@/components/Page";
import { Refresh } from "@/components/Refresh";
import { StatusDot, card, h2, label, muted, row } from "@/components/parts";
import { can } from "@/lib/access";
import { QUERY_SOURCES, QUERY_STATUSES, WEBSITE_RETENTION_DAYS, countQueries, isSource, listQueries, purgeIfDue, statusLabel, type Query, type QueryFilter } from "@/lib/queries";
import { hrefOf } from "@/lib/queries-links";
import { pageAccess } from "@/lib/session";
import { archiveQuery, removeQuery, restoreQuery, saveQuery } from "./actions";

export const metadata = { title: "Queries" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";

type Search = { view?: string; source?: string; q?: string; saved?: string; error?: string };

const STATUS_DOT: Record<string, string> = {
  new: "var(--lt-ink)",
  progress: "var(--primary)",
  answered: "var(--status-ok)",
  closed: "var(--text-muted)",
};

const VIEWS = [
  { value: "open", label: "Open" },
  ...QUERY_STATUSES,
  { value: "all", label: "All" },
  { value: "archived", label: "Archived" },
] as const;

const stamp = (at: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(at);

/** A field name as people read it: "peopleData" and "people_data" both become "People data". */
const titleOf = (key: string) => {
  const words = key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase();
};

/** Everything the form sent, nested lists and all. */
function Data({ value }: { value: Record<string, unknown> }) {
  const entries = Object.entries(value).filter(([, entry]) => entry !== null && entry !== "");
  if (!entries.length) return null;
  return (
    <dl className="q-data">
      {entries.map(([key, entry]) => (
        <div key={key}>
          <dt>{key.includes(" ") || key.includes(":") ? key : titleOf(key)}</dt>
          <dd>
            {entry && typeof entry === "object" && !Array.isArray(entry) ? (
              <Data value={entry as Record<string, unknown>} />
            ) : Array.isArray(entry) ? (
              entry.map((item) => (typeof item === "object" ? JSON.stringify(item) : String(item))).join(", ")
            ) : (
              String(entry)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Hidden({ filter }: { filter: Search }) {
  return (
    <>
      {filter.view ? <input type="hidden" name="_view" value={filter.view} /> : null}
      {filter.source ? <input type="hidden" name="_source" value={filter.source} /> : null}
      {filter.q ? <input type="hidden" name="_q" value={filter.q} /> : null}
    </>
  );
}

function Item({ query, filter, canDelete, href }: { query: Query; filter: Search; canDelete: boolean; href: string | null }) {
  const from = [query.name, query.email, query.organisation, query.phone].filter(Boolean).join(" · ");
  return (
    <article style={{ ...row, display: "flex", flexDirection: "column", gap: 8 }} aria-label={query.ref} data-query={query.ref}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px" }}>
        <span style={{ width: 64, font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{query.ref}</span>
        <span style={{ flex: "1 1 240px", minWidth: 0, font: "600 15px/22px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
          {query.topic || "No topic"}
        </span>
        {query.requestedAt ? <span className="q-tag">Help requested</span> : null}
        <StatusDot color={STATUS_DOT[query.status]}>{statusLabel(query.status)}</StatusDot>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", paddingLeft: 80 }} className="q-meta">
        <span style={{ ...muted, overflowWrap: "anywhere" }}>{from || "No contact given"}</span>
        <span style={muted}>
          {QUERY_SOURCES[query.source]} · {stamp(query.createdAt)}
          {query.owner ? ` · ${query.owner}` : ""}
        </span>
      </div>
      {href ? (
        <a href={href} className="q-meta link-action" style={{ paddingLeft: 80, minHeight: 0 }}>
          Open the {query.link?.startsWith("scan:") ? "report" : "check"} ›
        </a>
      ) : null}
      {query.message ? (
        <p className="q-meta" style={{ margin: 0, paddingLeft: 80, font: "var(--text-body-sm)", color: "var(--text)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {query.message}
        </p>
      ) : null}
      <details className="q-meta" style={{ paddingLeft: 80 }}>
        <summary className="link-action" style={{ cursor: "pointer", color: "var(--link)" }}>
          Full submission and follow-up
        </summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>
          <Data
            value={{
              Received: stamp(query.createdAt),
              Source: QUERY_SOURCES[query.source],
              "Signed in as": query.submittedBy ? `${query.submittedBy} (${query.submittedRole})` : null,
              ...query.data,
            }}
          />
          {query.archivedAt ? (
            <div className="inline-form">
              <form action={restoreQuery}>
                <input type="hidden" name="id" value={query.id} />
                <Hidden filter={filter} />
                <Button type="submit" variant="outline">
                  Restore
                </Button>
              </form>
              {canDelete ? <Delete query={query} filter={filter} /> : null}
            </div>
          ) : (
            <>
              <form action={saveQuery} className="form-grid">
                <input type="hidden" name="id" value={query.id} />
                <Hidden filter={filter} />
                <label className="form-field">
                  Status
                  <select name="status" className="input" defaultValue={query.status}>
                    {QUERY_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="form-field">
                  Owner
                  <input name="owner" type="email" className="input" defaultValue={query.owner} placeholder="name@pinebrooktechnologies.com" autoComplete="off" />
                </label>
                <label className="form-field" style={{ gridColumn: "1 / -1" }}>
                  {query.submittedBy ? "Reply, which the requester sees" : "Reply, kept here (the requester is not signed in)"}
                  <textarea name="reply" rows={2} maxLength={5000} className="input" defaultValue={query.reply} />
                </label>
                <label className="form-field" style={{ gridColumn: "1 / -1" }}>
                  Team notes, for the team only
                  <textarea name="notes" rows={2} maxLength={5000} className="input" defaultValue={query.notes} />
                </label>
                <div className="inline-form">
                  <Button type="submit">Save</Button>
                </div>
              </form>
              <div className="inline-form">
                <form action={archiveQuery}>
                  <input type="hidden" name="id" value={query.id} />
                  <Hidden filter={filter} />
                  <Button type="submit" variant="outline">
                    Archive {query.ref}
                  </Button>
                </form>
                {canDelete ? <Delete query={query} filter={filter} /> : null}
              </div>
            </>
          )}
          {query.updatedBy ? (
            <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
              Last changed {stamp(query.updatedAt)} by {query.updatedBy}
            </span>
          ) : null}
        </div>
      </details>
    </article>
  );
}

function Delete({ query, filter }: { query: Query; filter: Search }) {
  return (
    <form action={removeQuery}>
      <input type="hidden" name="id" value={query.id} />
      <Hidden filter={filter} />
      <ConfirmButton message={`Delete ${query.ref} for good? This cannot be undone.`}>Delete</ConfirmButton>
    </form>
  );
}

export default async function QueriesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { user, allowed } = await pageAccess("queries", "/queries");
  if (!allowed) return <Denied title="Queries" />;
  const search = await searchParams;
  const view = VIEWS.some((entry) => entry.value === search.view) ? (search.view as QueryFilter["view"]) : "open";
  const source = isSource(search.source) ? search.source : undefined;
  const q = (search.q ?? "").slice(0, 120);
  const filter: Search = { view: view === "open" ? undefined : view, source, q: q || undefined };
  await purgeIfDue();
  const [queries, counts] = await Promise.all([listQueries({ view, source, search: q }), countQueries()]);
  const canDelete = can(user!.role, "delete", user!.modules);
  const hrefs = await Promise.all(queries.map((query) => hrefOf(query.link, "team")));
  const hrefFor = (next: string) => {
    const params = new URLSearchParams({ ...(next !== "open" ? { view: next } : {}), ...(source ? { source } : {}), ...(q ? { q } : {}) });
    return `/queries${params.size ? `?${params}` : ""}`;
  };

  return (
    <Page
      title="Queries"
      accent="and requests."
      lead="Every form that reaches PineBrook: requests from Services, DPDPA readiness forms and one-click help requests from checks and reports, and the website's forms. A reply you write here is what the requester sees. The whole submission is kept here and never shared with a third party. New ones appear on their own."
    >
      <Refresh every={20000} />
      <Flash saved={search.saved} error={search.error} />

      <section style={card} aria-labelledby="list">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <h2 id="list" style={h2}>
            {queries.length} {queries.length === 1 ? "query" : "queries"}
            {queries.length === 200 ? ", newest" : ""}
          </h2>
          <span style={muted}>
            {counts.fresh} new · {counts.open} open · {counts.total} in all
          </span>
        </div>
        <nav aria-label="Filter by status" className="q-tabs">
          {VIEWS.map((entry) => (
            <Link key={entry.value} href={hrefFor(entry.value)} aria-current={entry.value === view ? "page" : undefined}>
              {entry.label}
            </Link>
          ))}
        </nav>
        <form method="get" action="/queries" className="inline-form">
          {view !== "open" ? <input type="hidden" name="view" value={view} /> : null}
          <select name="source" className="input" defaultValue={source ?? ""} aria-label="Source">
            <option value="">Every source</option>
            {Object.entries(QUERY_SOURCES).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
          <input name="q" type="search" className="input" defaultValue={q} placeholder="Search names, emails, text or Q-0012" aria-label="Search" style={{ flex: "1 1 220px" }} />
          <Button type="submit" variant="outline">
            Filter
          </Button>
        </form>
        {queries.length === 0 ? (
          <p style={{ margin: 0, ...row, ...muted }}>
            {view === "open" && !source && !q ? "Nothing open. New requests and forms show up here." : "No queries match."}
          </p>
        ) : null}
        {queries.map((query, index) => (
          <Item key={query.id} query={query} filter={filter} canDelete={canDelete} href={hrefs[index]} />
        ))}
      </section>

      <section style={card} aria-labelledby="website">
        <h2 id="website" style={h2}>
          From the website
        </h2>
        <p style={{ margin: 0, ...muted }}>
          The website&apos;s server sends each form to <span style={{ fontFamily: "var(--font-mono)" }}>POST /api/queries</span> with{" "}
          <span style={{ fontFamily: "var(--font-mono)" }}>Authorization: Bearer QUERIES_INTAKE_SECRET</span>, as JSON or form fields. Name, email,
          organisation, phone, topic and message fill the columns; every field is kept in the full submission. Website enquiries are deleted{" "}
          {WEBSITE_RETENTION_DAYS} days after they arrive, as the website&apos;s privacy notice promises.
          {process.env.QUERIES_INTAKE_SECRET ? "" : " QUERIES_INTAKE_SECRET is not set, so the website cannot send yet."}
        </p>
        <span style={label}>Kept in PineBrook Accounts only</span>
      </section>
    </Page>
  );
}
