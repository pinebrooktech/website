import Link from "next/link";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { StatusDot, muted, row, type Tone } from "@/components/app/parts";
import { sendRequest } from "@/app/(app)/id/(workspace)/services/actions";
import { statusLabel, type Query } from "@/lib/queries";
import { GENERAL, SOLUTIONS, slugOf } from "@/lib/services/catalogue";
import { fullReportRequestText, packRequestText, requestedPacks } from "@/lib/dpdpa/pack-request";
import { appPath } from "@/lib/paths";

const ZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";

export const STATUS_TONE: Record<string, Tone> = { new: "ink", progress: "info", answered: "ok", closed: "neutral" };

const day = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short" }).format(at);

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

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
            <a href={appPath(`/services?request=${slug}#request`)} className="svc-connect" aria-label={`Request ${item.title}`}>
              Request ›
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function RequestForm({ chosen, pack, site, organisation }: { chosen?: string; pack?: string | string[]; site?: string; organisation: string | null }) {
  const service = SOLUTIONS.find((item) => slugOf(item.title) === chosen);
  const packs = requestedPacks(typeof pack === "string" ? [pack] : (pack ?? []));
  return (
    <form action={sendRequest} className="form-grid" id="request-form">
      <Select label="Service" name="service" defaultValue={service ? slugOf(service.title) : GENERAL}>
          {SOLUTIONS.map((item) => (
            <option key={item.title} value={slugOf(item.title)}>
              {item.title}
            </option>
          ))}
          <option value={GENERAL}>Something else</option>
        </Select>
      {organisation === null ? null : <Input label="Organisation" name="organisation" maxLength={160} defaultValue={organisation} autoComplete="organization" />}
      <Input label="Phone, optional" name="phone" type="tel" maxLength={40} autoComplete="tel" />
      <Textarea label="What do you need?" fieldClassName="span-all" name="message" rows={4} maxLength={5000} required defaultValue={site ? fullReportRequestText(site) : packs.length ? packRequestText(packs) : undefined} placeholder="The problem, the systems involved and when you need it solved." />
      <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}>
        <Button type="submit">Send Request</Button>
      </div>
    </form>
  );
}

export function RequestList({ queries, hrefs, compact = false }: { queries: Query[]; hrefs?: (string | null)[]; compact?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }} aria-label="Your requests">
      {queries.map((query, index) => (
        <article key={query.id} data-request={query.ref} style={{ display: "flex", flexDirection: "column", gap: 4, ...row, paddingBottom: 8 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px" }}>
            <span style={{ width: 64, font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{query.ref}</span>
            <span style={{ flex: "1 1 200px", minWidth: 0, font: "700 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
              {query.topic}
            </span>
            <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{day(query.createdAt)}</span>
            <StatusDot tone={STATUS_TONE[query.status] ?? "neutral"}>{statusLabel(query.status)}</StatusDot>
          </div>
          {compact ? null : (
            <div className="q-meta" style={{ paddingLeft: 80, display: "flex", flexDirection: "column", gap: 4 }}>
              {query.requestedAt ? <span style={muted}>Help requested {day(query.requestedAt)}.</span> : null}
              {query.reply ? (
                <p className="svc-reply">
                  <span style={{ font: "700 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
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
