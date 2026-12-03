import Link from "next/link";
import { Button } from "@/components/app/Button";
import { Denied, Page } from "@/components/app/Page";
import { card, h2, muted } from "@/components/app/parts";
import { AUDIT_GROUPS, AUDIT_RETENTION_DAYS, readAudit, type AuditEntry } from "@/lib/audit";
import { pageAccess } from "@/lib/session";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Audit log" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const stamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const ACTION: Record<string, string> = {
  "auth.signin": "Signed in",
  "auth.signout": "Signed out",
  "auth.code_refused": "Wrong or expired sign-in code",
  "auth.signin_refused": "Sign-in refused",
  "iam.user_created": "Account created at first sign-in",
  "iam.user_added": "Added a person",
  "iam.user_removed": "Removed a person",
  "iam.role_changed": "Changed role",
  "iam.role_switched": "Switched their own role",
  "data.connected": "Opened a database in Data",
  "data.query_run": "Ran a query in Data",
  "iam.organisation_changed": "Changed organisation",
  "iam.suspended": "Suspended",
  "iam.reinstated": "Reinstated",
  "iam.profile_updated": "Updated their profile",
  "org.created": "Added an organisation",
  "org.updated": "Edited an organisation",
  "org.deleted": "Deleted an organisation",
  "org.archived": "Archived an organisation",
  "org.restored": "Restored an organisation",
  "workflow.card_created": "Created a card",
  "workflow.cards_imported": "Imported cards",
  "workflow.card_moved": "Moved a card",
  "workflow.assignees_changed": "Changed assignees",
  "workflow.card_removed": "Removed a card",
  "workflow.card_edited": "Edited a card",
  "workflow.card_archived": "Archived a card",
  "workflow.card_restored": "Restored a card",
  "workflow.card_deleted": "Deleted a card",
  "uptime.monitor_created": "Added a monitor",
  "uptime.monitor_paused": "Paused a monitor",
  "uptime.monitor_resumed": "Resumed a monitor",
  "uptime.monitor_removed": "Removed a monitor",
  "uptime.monitor_edited": "Edited a monitor",
  "uptime.monitor_archived": "Archived a monitor",
  "uptime.monitor_restored": "Restored a monitor",
  "uptime.monitor_deleted": "Deleted a monitor",
  "uptime.checks_run": "Ran checks now",
  "uptime.incident_update": "Posted an incident update",
  "dpdpa.scan_started": "Started a DPDPA scan",
  "dpdpa.check_started": "Ran a DPDPA readiness check",
  "readiness.check_started": "Ran a DPDPA readiness check",
  "settings.module_changed": "Changed a module in Settings",
  "dpdpa.scan_cancelled": "Cancelled a DPDPA scan",
  "dpdpa.report_viewed": "Viewed a DPDPA report",
  "dpdpa.report_downloaded": "Downloaded a DPDPA report",
  "access.denied": "Refused access",
  "access.audit_exported": "Downloaded the audit log",
  "system.logs_flushed": "Flushed the logs",
};

function describe(detail: Record<string, unknown>) {
  const text = Object.entries(detail)
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([key, value]) => `${key}: ${typeof value === "object" ? JSON.stringify(value) : String(value)}`)
    .join(" · ");
  return text.length > 240 ? `${text.slice(0, 239)}…` : text;
}

function Entry({ entry }: { entry: AuditEntry }) {
  return (
    <tr>
      <td data-label="When" style={{ whiteSpace: "nowrap", fontFamily: "var(--font-mono)", fontSize: 13 }}>
        {stamp.format(entry.at)}
      </td>
      <td data-label="Who">
        <div style={{ color: "var(--ink)", overflowWrap: "normal" }}>{entry.actorEmail ?? "Not signed in"}</div>
        {entry.actorRole ? <span className="badge">{entry.actorRole}</span> : null}
      </td>
      <td data-label="What">
        <div style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{ACTION[entry.action] ?? entry.action}</div>
        <div style={{ font: "400 12px/16px var(--font-mono)", color: "var(--text-muted)", overflowWrap: "normal" }}>{entry.action}</div>
      </td>
      <td data-label="On">
        {entry.target ? <div style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{entry.target}</div> : null}
        {Object.keys(entry.detail).length ? <div style={muted}>{describe(entry.detail)}</div> : null}
      </td>
    </tr>
  );
}

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ group?: string; q?: string; before?: string }> }) {
  const [access, { group = "", q = "", before }] = await Promise.all([pageAccess("audit", appPath("/audit")), searchParams]);
  if (!access.allowed) return <Denied title="Audit" accent="log." />;
  const actor = q.trim().slice(0, 120);
  const { entries, more } = await readAudit({ group, actor, before: Number(before) || undefined });
  const query = (extra: Record<string, string>) =>
    appPath(`/audit?${new URLSearchParams(Object.entries({ group, q: actor, ...extra }).filter(([, value]) => value))}`);

  return (
    <Page
      title="Audit"
      accent="log."
      lead={`Every sign-in, access change and edit, with who did it and their role at the time. Entries are kept ${AUDIT_RETENTION_DAYS} days.`}
      actions={
        <a href={`/api/audit/export?${new URLSearchParams({ group, q: actor })}`} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
          Download CSV
        </a>
      }
    >
      <form method="get" action={appPath("/audit")} className="inline-form" role="search">
        <select name="group" defaultValue={group} className="input" aria-label="Kind of entry">
          <option value="">Everything</option>
          {Object.entries(AUDIT_GROUPS).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <input name="q" defaultValue={actor} placeholder="Email or item" className="input" aria-label="Email or item" style={{ flex: "1 1 200px" }} />
        <Button type="submit" variant="outline">
          Filter
        </Button>
        {group || actor ? <Link href={appPath("/audit")}>Clear</Link> : null}
      </form>

      <section style={card} aria-labelledby="entries">
        <h2 id="entries" style={h2}>
          {before ? "Older entries" : "Latest entries"}
        </h2>
        {entries.length === 0 ? (
          <p style={{ margin: 0, ...muted }}>Nothing matches.</p>
        ) : (
          <div className="table-wrap">
            <table className="table table--stack">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>What</th>
                  <th>On</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <Entry key={entry.id} entry={entry} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="inline-form">
          {before ? <Link href={query({})}>Newest</Link> : null}
          {more ? <Link href={query({ before: String(entries.at(-1)!.id) })}>Older entries</Link> : null}
        </div>
      </section>
    </Page>
  );
}
