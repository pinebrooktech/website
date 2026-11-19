import Link from "next/link";
import { Button } from "@/components/Button";
import { StatusDot, muted, row } from "@/components/parts";
import { sendRequest } from "@/app/(workspace)/services/actions";
import { statusLabel, type Query } from "@/lib/queries";
import { GENERAL, SOLUTIONS, SITE, slugOf } from "@/lib/services/catalogue";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";

export const STATUS_DOT: Record<string, string> = {
  new: "var(--lt-ink)",
  progress: "var(--primary)",
  answered: "var(--status-ok)",
  closed: "var(--text-muted)",
};

/** What the requester reads for each status. */
const STATUS_NOTE: Record<string, string> = {
  new: "Received. The team picks it up within a working day.",
  progress: "The team is working on it.",
  answered: "The team has answered.",
  closed: "Closed.",
};

const day = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short" }).format(at);

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** The ten services. Full shows how each is solved and links to the website; compact is Home's preview. */
export function ServiceTiles({ chosen, compact = false, limit }: { chosen?: string; compact?: boolean; limit?: number }) {
  const items = limit ? SOLUTIONS.slice(0, limit) : SOLUTIONS;
  return (
    <ul className={compact ? "svc-tiles svc-tiles--compact" : "svc-tiles"}>
      {items.map((item) => {
        const slug = slugOf(item.title);
        return (
          <li key={slug} className="svc-tile" data-current={slug === chosen || undefined} data-service={slug}>
            <span className="svc-icon">
              <Icon d={item.icon} />
            </span>
            <span className="svc-title">{item.title}</span>
            <span className="svc-desc">{item.description}</span>
            {compact ? null : (
              <details className="svc-how">
                <summary>How we solve it</summary>
                <p>{item.solution}</p>
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    More on pinebrooktechnologies.com
                  </a>
                ) : null}
              </details>
            )}
            <a href={`/services?request=${slug}#request`} className="svc-connect" aria-label={`Request ${item.title}`}>
              Request ›
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function RequestForm({ chosen, organisation }: { chosen?: string; organisation: string }) {
  const service = SOLUTIONS.find((item) => slugOf(item.title) === chosen);
  return (
    <form action={sendRequest} className="form-grid" id="request-form">
      <label className="form-field">
        Service
        <select name="service" className="input" defaultValue={service ? slugOf(service.title) : GENERAL}>
          {SOLUTIONS.map((item) => (
            <option key={item.title} value={slugOf(item.title)}>
              {item.title}
            </option>
          ))}
          <option value={GENERAL}>Something else</option>
        </select>
      </label>
      <label className="form-field">
        Organisation
        <input name="organisation" className="input" maxLength={160} defaultValue={organisation} autoComplete="organization" />
      </label>
      <label className="form-field">
        Phone, optional
        <input name="phone" type="tel" className="input" maxLength={40} autoComplete="tel" />
      </label>
      <label className="form-field" style={{ gridColumn: "1 / -1" }}>
        What do you need?
        <textarea name="message" className="input" rows={4} maxLength={5000} required placeholder="The problem, the systems involved and when you need it solved." />
      </label>
      <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}>
        <Button type="submit">Send Request</Button>
        <span style={muted}>
          Goes to the PineBrook team only, never to a third party. More about us on{" "}
          <a href={SITE} target="_blank" rel="noopener noreferrer">
            pinebrooktechnologies.com
          </a>
          .
        </span>
      </div>
    </form>
  );
}

/** A person's own requests: status, the team's reply, and a link to the check or report it is about. */
export function RequestList({ queries, hrefs, compact = false }: { queries: Query[]; hrefs?: (string | null)[]; compact?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }} aria-label="Your requests">
      {queries.map((query, index) => (
        <article key={query.id} data-request={query.ref} style={{ display: "flex", flexDirection: "column", gap: 4, ...row, paddingBottom: 8 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px" }}>
            <span style={{ width: 64, font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{query.ref}</span>
            <span style={{ flex: "1 1 200px", minWidth: 0, font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
              {query.topic}
            </span>
            <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{day(query.createdAt)}</span>
            <StatusDot color={STATUS_DOT[query.status] ?? "var(--text-muted)"}>{statusLabel(query.status)}</StatusDot>
          </div>
          {compact ? null : (
            <div className="q-meta" style={{ paddingLeft: 80, display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={muted}>
                {STATUS_NOTE[query.status]}
                {query.requestedAt ? ` Help requested ${day(query.requestedAt)}.` : ""}
              </span>
              {query.reply ? (
                <p className="svc-reply">
                  <span style={{ font: "600 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
                    PineBrook replied{query.repliedAt ? ` on ${day(query.repliedAt)}` : ""}
                  </span>
                  {query.reply}
                </p>
              ) : null}
              {hrefs?.[index] ? (
                <Link href={hrefs[index]!} className="link-action" style={{ minHeight: 0 }}>
                  Open the {query.link?.startsWith("scan:") ? "report" : "check"} ›
                </Link>
              ) : null}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
