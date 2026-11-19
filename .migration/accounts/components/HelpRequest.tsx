import Link from "next/link";
import { askForAccess, askForHelp } from "@/app/(workspace)/dpdpa/actions";
import { Button } from "@/components/Button";
import { STATUS_DOT } from "@/components/Services";
import { StatusDot, card, h2, muted } from "@/components/parts";
import { statusLabel, type Query } from "@/lib/queries";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const day = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(at);

/** Where a request stands: its reference, status and the team's reply. */
export function RequestStatus({ query }: { query: Query }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }} data-help={query.ref}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px" }}>
        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{query.ref}</span>
        <StatusDot color={STATUS_DOT[query.status] ?? "var(--text-muted)"}>{statusLabel(query.status)}</StatusDot>
        <span style={muted}>Sent {day(query.requestedAt ?? query.createdAt)}</span>
      </div>
      {query.reply ? (
        <p className="svc-reply">
          <span style={{ font: "600 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
            PineBrook replied{query.repliedAt ? ` on ${day(query.repliedAt)}` : ""}
          </span>
          {query.reply}
        </p>
      ) : (
        <span style={muted}>{query.status === "new" ? "Received. The team picks it up within a working day." : "No reply yet."}</span>
      )}
      <Link href="/services#requests" className="link-action" style={{ minHeight: 0 }}>
        All your requests
      </Link>
    </div>
  );
}

/**
 * One click sends a help request about this check or report, with its results, to Queries. Once
 * sent, the card shows its status and the team's reply instead of the button.
 */
export function HelpRequest({
  kind,
  id,
  query,
  title,
  lead,
  button,
}: {
  kind: "check" | "scan" | "access";
  id: string;
  query: Query | null;
  title: string;
  lead: string;
  button: string;
}) {
  // Help already asked for. A readiness form's own record exists before anyone asks, so it does not count.
  const asked = query && (kind === "access" || query.requestedAt) ? query : null;
  return (
    <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby={`help-${kind}`} className="no-print">
      <h2 id={`help-${kind}`} style={h2}>
        {title}
      </h2>
      {asked ? (
        <RequestStatus query={asked} />
      ) : (
        <>
          <span style={muted}>{lead}</span>
          <form action={kind === "access" ? askForAccess : askForHelp}>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={id} />
            <Button type="submit">{button}</Button>
          </form>
          <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>One click. It goes to the PineBrook team only, with these results.</span>
        </>
      )}
    </section>
  );
}
