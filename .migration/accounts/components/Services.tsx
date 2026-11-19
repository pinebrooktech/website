import { Button } from "@/components/Button";
import { Flash } from "@/components/Page";
import { StatusDot, card, cardHead, h2, muted, row } from "@/components/parts";
import { sendRequest } from "@/app/(workspace)/home/actions";
import { statusLabel, type Query } from "@/lib/queries";
import { GENERAL, SOLUTIONS, slugOf } from "@/lib/services/catalogue";

const STATUS_DOT: Record<string, string> = {
  new: "var(--lt-ink)",
  progress: "var(--primary)",
  answered: "var(--status-ok)",
  closed: "var(--text-muted)",
};

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const day = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }).format(at);

/**
 * PineBrook's ten services on Home, each with Connect, and one form to share a requirement. What is
 * sent lands in Queries for the team, and stays in PineBrook Accounts.
 */
export function Services({
  connect,
  organisation,
  mine,
  sent,
  error,
}: {
  /** The service whose Connect was clicked, which opens the form with it chosen. */
  connect?: string;
  organisation: string;
  mine: Query[];
  sent?: string;
  error?: string;
}) {
  const chosen = SOLUTIONS.find((item) => slugOf(item.title) === connect);
  const open = Boolean(connect || sent || error);
  return (
    <section id="services" style={card} aria-labelledby="services-title">
      <div style={cardHead}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: "1 1 320px" }}>
          <h2 id="services-title" style={h2}>
            Our services, <span style={{ color: "var(--accent-text)" }}>ten ways we help.</span>
          </h2>
          <p style={{ margin: 0, ...muted }}>Pick one to connect with the team, or share a requirement in your own words.</p>
        </div>
        <a href={`/home?connect=${GENERAL}#share`} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
          Share a Requirement
        </a>
      </div>

      <ul className="svc-tiles">
        {SOLUTIONS.map((item) => {
          const slug = slugOf(item.title);
          return (
            <li key={slug} className="svc-tile" data-current={slug === connect || undefined}>
              <span className="svc-icon">
                <Icon d={item.icon} />
              </span>
              <span className="svc-title">{item.title}</span>
              <span className="svc-desc">{item.description}</span>
              <a href={`/home?connect=${slug}#share`} className="svc-connect" aria-label={`Connect about ${item.title}`}>
                Connect ›
              </a>
            </li>
          );
        })}
      </ul>

      <details id="share" className="svc-share" open={open}>
        <summary>Share a requirement</summary>
        <Flash saved={sent ? `Sent. ${sent} is with the PineBrook team; its status shows below.` : undefined} error={error} />
        <form action={sendRequest} className="form-grid">
          <label className="form-field">
            Service
            <select name="service" className="input" defaultValue={chosen ? slugOf(chosen.title) : GENERAL}>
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
            <span style={muted}>Goes to the PineBrook team only. We never share it with third parties.</span>
          </div>
        </form>
      </details>

      {mine.length ? (
        <div style={{ display: "flex", flexDirection: "column" }} aria-label="Your requests">
          <span style={{ ...muted, paddingBottom: 8 }}>Your requests</span>
          {mine.map((query) => (
            <div key={query.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", ...row, paddingBottom: 8 }}>
              <span style={{ width: 64, font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{query.ref}</span>
              <span style={{ flex: "1 1 200px", minWidth: 0, font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                {query.topic}
              </span>
              <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{day(query.createdAt)}</span>
              <StatusDot color={STATUS_DOT[query.status] ?? "var(--text-muted)"}>{statusLabel(query.status)}</StatusDot>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
