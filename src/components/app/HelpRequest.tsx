import Link from "next/link";
import { askForHelp } from "@/app/(app)/id/(workspace)/dpdpa/actions";
import { connectReadiness } from "@/app/(app)/id/(workspace)/readiness/actions";
import { Button } from "@/components/app/Button";
import { STATUS_DOT } from "@/components/app/Services";
import { StatusDot, card, h2, muted } from "@/components/app/parts";
import { statusLabel, type Query } from "@/lib/queries";
import { appPath } from "@/lib/paths";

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
      ) : null}
      <Link href={appPath("/services#requests")} className="link-action" style={{ minHeight: 0 }}>
        All your requests
      </Link>
    </div>
  );
}

/**
 * The readiness check's call to action. One click sends the check to Queries; once sent, the card shows
 * the request's status and the team's reply instead of the button.
 */
export function Connect({ id, query }: { id: string; query: Query | null }) {
  // A check's own record exists before anyone connects, so only a request that was sent counts.
  if (!query?.requestedAt) return null;
  return (
    <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="connect" className="no-print">
      <h2 id="connect" style={h2}>
        Connect with PineBrook
      </h2>
      <RequestStatus query={query} />
    </section>
  );
}

/** The button itself, for the page header where it stays in reach: nothing once the request has been sent. */
export function ConnectAction({ id, query }: { id: string; query: Query | null }) {
  if (query?.requestedAt) return null;
  return (
    <form action={connectReadiness}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit">Connect</Button>
    </form>
  );
}

/** Asks PineBrook for help with a DPDPA report. Once sent, the card shows its status and the team's reply. */
export function HelpRequest({ id, query }: { id: string; query: Query | null }) {
  if (!query?.requestedAt) return null;
  return (
    <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="help-scan" className="no-print">
      <h2 id="help-scan" style={h2}>
        Need help fixing these?
      </h2>
      <RequestStatus query={query} />
    </section>
  );
}

/** The button itself, for the page header: nothing once the request has been sent. */
export function HelpAction({ id, query }: { id: string; query: Query | null }) {
  if (query?.requestedAt) return null;
  return (
    <form action={askForHelp}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit">Ask PineBrook to Help</Button>
    </form>
  );
}
