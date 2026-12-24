import Link from "next/link";
import { askForHelp } from "@/app/(app)/id/(workspace)/dpdpa/actions";
import { connectReadiness } from "@/app/(app)/id/(workspace)/readiness/actions";
import { Button, Card } from "@/components/ui";
import { BookCall } from "@/components/app/BookCall";
import { STATUS_TONE } from "@/components/app/Services";
import { StatusDot, h2, muted } from "@/components/app/parts";
import { statusLabel, type Query } from "@/lib/queries";
import { callLabel, upcomingCall } from "@/lib/expert-slots";
import { calendarConfigured } from "@/lib/google-calendar";
import { appPath } from "@/lib/paths";

const ZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";
const day = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(at);

export function RequestStatus({ query }: { query: Query }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }} data-help={query.ref}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px" }}>
        <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{query.ref}</span>
        <StatusDot tone={STATUS_TONE[query.status] ?? "neutral"}>{statusLabel(query.status)}</StatusDot>
        <span style={muted}>Sent {day(query.requestedAt ?? query.createdAt)}</span>
      </div>
      {query.reply ? (
        <p className="svc-reply">
          <span style={{ font: "700 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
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

export function Connect({ id, query }: { id: string; query: Query | null }) {
  if (!query?.requestedAt) return null;
  return (
    <Card as="section" className="stack card--selected no-print" aria-labelledby="connect">
      <h2 id="connect" style={h2}>
        Connect with PineBrook
      </h2>
      <RequestStatus query={query} />
    </Card>
  );
}

export function ConnectAction({ id, query }: { id: string; query: Query | null }) {
  if (query?.requestedAt) return null;
  return (
    <form action={connectReadiness}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit">Connect</Button>
    </form>
  );
}

export function HelpRequest({ id, query }: { id: string; query: Query | null }) {
  if (!query?.requestedAt) return null;
  const call = upcomingCall(query.data, new Date());
  return (
    <Card as="section" className="stack card--selected no-print" aria-labelledby="help-scan">
      <h2 id="help-scan" style={h2}>
        {call ? "Your DPDPA Enquiries call" : "Need help fixing these?"}
      </h2>
      {call ? (
        <p style={{ margin: 0 }} data-call>
          {callLabel(call.start)}{" "}
          {call.meetLink ? (
            <a href={call.meetLink} target="_blank" rel="noopener noreferrer">
              Open Google Meet link
            </a>
          ) : null}
        </p>
      ) : null}
      <RequestStatus query={query} />
    </Card>
  );
}

export function HelpAction({ id, query, site, email }: { id: string; query: Query | null; site: string; email: string }) {
  if (calendarConfigured) return upcomingCall(query?.data, new Date()) ? null : <BookCall id={id} site={site} email={email} />;
  if (query?.requestedAt) return null;
  return (
    <form action={askForHelp}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit">Connect with expert</Button>
    </form>
  );
}
