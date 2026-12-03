import Link from "next/link";
import type { CSSProperties } from "react";
import { ClientHome, GuestHome } from "./Outside";
import { COLUMN_DOT, Status, StatusDot, card, cardHead, cardSelected, h2, label, muted, row } from "@/components/app/parts";
import { listUsers } from "@/lib/iam";
import { runResult, scanHref, when } from "@/components/app/dpdpa";
import { GUEST_FREE_SCANS } from "@/lib/dpdpa/access";
import { listRuns, scansUsed, usageThisMonth } from "@/lib/dpdpa/runs";
import { QUERY_SOURCES, countQueries, listQueries, statusLabel } from "@/lib/queries";
import { allows, currentUser } from "@/lib/session";
import { readSnapshot } from "@/lib/uptime/engine";
import { inSentence, incidentTitle, startedLabel, stateOf } from "@/lib/uptime/view";
import { listCards, recentCards } from "@/lib/workflow/cards";
import { COLUMNS, type Card, type Column } from "@/lib/workflow/types";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Home" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const COLUMN_NAME = Object.fromEntries(COLUMNS.map((column) => [column.key, column.name])) as Record<Column, string>;

const statCard: CSSProperties = { ...card, flex: "1 1 200px", minWidth: 0, gap: 4, textDecoration: "none" };
const statValue: CSSProperties = { font: "var(--text-stat)", color: "var(--ink)" };
const link: CSSProperties = { display: "inline-flex", alignItems: "center", minHeight: 44, font: "var(--text-button)" };

function today() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, weekday: "long", day: "numeric", month: "long" }).formatToParts(
    Date.now(),
  );
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  return { weekday: part("weekday"), date: `${part("day")} ${part("month")}` };
}

function ago(t: number) {
  const minutes = Math.round((Date.now() - t) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short" }).format(t);
}

/** Assignees are typed names, so match the signed-in person by full name, first name or email name. */
function isMine(card: Card, name: string, email: string) {
  const handles = new Set([name.toLowerCase(), name.split(/\s+/)[0]?.toLowerCase(), email.split("@")[0].toLowerCase()].filter(Boolean));
  return card.assignees.some((person) => handles.has(person.toLowerCase()));
}

function Stat({ href, title, value, note }: { href: string; title: string; value: string; note: string }) {
  return (
    <Link href={href} style={statCard}>
      <span style={label}>{title}</span>
      <span style={statValue}>{value}</span>
      <span style={muted}>{note}</span>
    </Link>
  );
}

export default async function HomePage() {
  const user = (await currentUser())!;
  // Requests moved to Services. Old /home?connect= links are redirected to it in next.config.ts, before this page starts.
  const name = user.name || user.email.split("@")[0];
  const email = user.email;
  const staff = allows(user, "workflow");
  const uptimeOn = allows(user, "uptime");
  const admin = allows(user, "members");
  const first = name.split(/\s+/)[0];

  const outside = user.role === "guest" || user.role === "client";
  const scannerOn = allows(user, "dpdpa.scan");
  // The one New Scan on the page is here in the header, so a card never repeats it. A guest out of free scans has none.
  // The two reads belong to different roles, so at most one runs; the guest's count is handed to GuestHome, which would otherwise read it again.
  const [guestUsed, usage] = await Promise.all([
    user.role === "guest" && scannerOn ? scansUsed(user.email) : Promise.resolve(null),
    user.role === "client" ? usageThisMonth({ email: user.email, organisationId: user.organisationId }) : Promise.resolve(null),
  ]);
  const guestLeft = guestUsed === null ? null : Math.max(0, GUEST_FREE_SCANS - guestUsed);
  const header = outside ? (
    <header className="page-head" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
          {user.role === "client" && user.organisationName ? user.organisationName : user.role === "guest" ? "Free account" : "PineBrook Technologies"}
        </span>
        <h1 style={{ margin: 0, font: "var(--text-h3)", color: "var(--ink)" }}>
          Hello, <span style={{ color: "var(--accent-text)" }}>{first}.</span>
        </h1>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}>
        {usage ? (
          <span className="usage" data-usage title="Used this month">
            This month · {usage.scans} {usage.scans === 1 ? "scan" : "scans"} · {usage.checks} {usage.checks === 1 ? "check" : "checks"}
          </span>
        ) : null}
        {scannerOn && guestLeft !== 0 ? (
          <Link href={appPath("/dpdpa/new")} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            New Scan
          </Link>
        ) : null}
      </div>
    </header>
  ) : (
    <header className="page-head" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{user.role === "client" && user.organisationName ? user.organisationName : "PineBrook Technologies"}</span>
        <h1 style={{ margin: 0, font: "var(--text-h3)", color: "var(--ink)" }}>
          {today().weekday}, <span style={{ color: "var(--accent-text)" }}>{today().date}.</span>
        </h1>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        {uptimeOn ? (
          <Link href={appPath("/uptime")} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            Uptime
          </Link>
        ) : null}
        {staff ? (
          <Link href={appPath("/workflow")} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            Open Workflow
          </Link>
        ) : null}
      </div>
    </header>
  );

  const shell = (children: React.ReactNode) => (
    <main
      data-theme="light"
      className={user.role === "client" ? "home home--fit" : "home"}
      style={{
        flex: "999 1 560px",
        minWidth: 0,
        padding: 32,
        background: "var(--surface)",
        color: "var(--text)",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {header}
      {children}
    </main>
  );

  if (user.role === "guest") return shell(<GuestHome user={user} services={allows(user, "services")} readiness={allows(user, "readiness")} scanner={scannerOn} used={guestUsed ?? 0} />);
  if (user.role === "client")
    return shell(
      <ClientHome
        user={user}
        status={allows(user, "status")}
        scanner={scannerOn}
        readiness={allows(user, "readiness")}
        services={allows(user, "services")}
      />,
    );

  const queriesOn = allows(user, "queries");
  const scansOn = allows(user, "dpdpa.all");
  const [uptime, board, activity, people, queries, openQueries, scans] = await Promise.all([
    uptimeOn ? readSnapshot() : Promise.resolve({ monitors: [], incidents: [] }),
    staff ? listCards() : Promise.resolve(null),
    staff ? recentCards() : Promise.resolve([]),
    admin ? listUsers() : Promise.resolve([]),
    queriesOn ? countQueries() : Promise.resolve(null),
    queriesOn ? listQueries({ view: "open" }).then((list) => list.slice(0, 5)) : Promise.resolve([]),
    scansOn ? listRuns({ kind: "scan", limit: 4 }) : Promise.resolve([]),
  ]);
  const waiting = people.filter((person) => person.role === "guest" && !person.suspended);

  const active = uptime.monitors.filter(({ config }) => !config.paused && !config.archived);
  const upCount = active.filter(({ data }) => data.status === "up").length;
  const failing = active.filter(({ data }) => data.status === "down" || data.status === "degraded");
  const open = uptime.incidents.filter((incident) => incident.resolvedAt === null);

  const cards = board?.cards ?? [];
  const mine = cards.filter((entry) => entry.col !== "done" && isMine(entry, name, email));
  const inProgress = cards.filter((entry) => entry.col === "progress");
  const unowned = inProgress.filter((entry) => entry.assignees.length === 0);
  const doneCount = cards.filter((entry) => entry.col === "done").length;

  const attention = [
    ...(queries?.fresh
      ? [
          {
            key: "queries",
            title: `${queries.fresh} new ${queries.fresh === 1 ? "query" : "queries"}`,
            note: `${queries.open} open in all`,
            href: appPath("/queries"),
            action: "Open Queries",
          },
        ]
      : []),
    ...(waiting.length
      ? [
          {
            key: "guests",
            title: `${waiting.length} ${waiting.length === 1 ? "guest is" : "guests are"} waiting for access`,
            note: waiting
              .slice(0, 3)
              .map((person) => person.email)
              .join(", "),
            href: appPath("/members"),
            action: "Review",
          },
        ]
      : []),
    ...open.map((incident) => ({
      key: incident.id,
      title: incidentTitle(incident),
      note: `Incident open since ${inSentence(startedLabel(incident.startedAt))}`,
      href: appPath("/uptime#incidents"),
      action: "Open incident",
    })),
    ...unowned.map((entry) => ({
      key: entry.id,
      title: `${entry.id} has nobody assigned`,
      note: `${entry.title}, in progress`,
      href: appPath("/workflow"),
      action: "Assign",
    })),
  ];

  return shell(
    <>
      <section style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        {staff ? (
          <>
            <Stat
              href={appPath("/workflow")}
              title="Your cards"
              value={String(mine.length)}
              note={mine.length ? `${mine.filter((entry) => entry.col === "progress").length} in progress` : "Nothing assigned to you"}
            />
            <Stat
              href={appPath("/workflow")}
              title="In progress"
              value={String(inProgress.length)}
              note={`${cards.filter((entry) => entry.col === "todo").length} waiting in To Do`}
            />
          </>
        ) : null}
        {uptimeOn ? (
        <Stat
          href={appPath("/uptime")}
          title="Services up"
          value={active.length ? `${upCount} of ${active.length}` : "n/a"}
          note={
            failing.length
              ? failing.map(({ config, data }) => `${config.name} ${stateOf(config, data).text.toLowerCase()}`).join(", ")
              : active.length
                ? "Nothing failing"
                : "No monitors yet"
          }
        />
        ) : null}
        {staff ? (
          <Stat href={appPath("/workflow")} title="Done, 30 days" value={String(doneCount)} note="Cards finished" />
        ) : uptimeOn ? (
          <Stat
            href={appPath("/uptime#incidents")}
            title="Open incidents"
            value={String(open.length)}
            note={open.length ? "See Uptime" : "None open"}
          />
        ) : null}
      </section>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 24 }}>
        <div style={{ flex: "999 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
          {staff ? (
            <section style={card} aria-labelledby="your-work">
              <div style={cardHead}>
                <h2 id="your-work" style={h2}>
                  Your work
                </h2>
                <Link href={appPath("/workflow")} style={link}>
                  Workflow
                </Link>
              </div>
              {mine.length === 0 ? (
                <p style={{ margin: 0, ...row, ...muted }}>No open cards are assigned to {first}. Cards list assignees by name.</p>
              ) : (
                mine.map((entry) => (
                  <div key={entry.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", ...row }}>
                    <span style={{ width: 72, font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{entry.id}</span>
                    <span
                      style={{
                        flex: "1 1 220px",
                        minWidth: 0,
                        font: "600 14px/20px var(--font-sans)",
                        color: "var(--ink)",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {entry.title}
                    </span>
                    <StatusDot color={COLUMN_DOT[entry.col]}>{COLUMN_NAME[entry.col]}</StatusDot>
                  </div>
                ))
              )}
            </section>
          ) : null}

          {staff ? (
            <section style={card} aria-labelledby="activity">
              <h2 id="activity" style={h2}>
                Board activity
              </h2>
              {activity.length === 0 ? (
                <p style={{ margin: 0, ...row, ...muted }}>No cards yet. Add or import work on the workflow board.</p>
              ) : (
                activity.map((entry) => (
                  <div key={entry.id} style={{ display: "flex", gap: 12, ...row }}>
                    <span style={{ flexShrink: 0, width: 96, whiteSpace: "nowrap", font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                      {ago(entry.updatedAt)}
                    </span>
                    <span style={{ minWidth: 0, font: "var(--text-body-sm)", color: "var(--text)", overflowWrap: "anywhere" }}>
                      {entry.id} {entry.title} <span style={{ color: "var(--text-muted)" }}>· {COLUMN_NAME[entry.col]}</span>
                    </span>
                  </div>
                ))
              )}
            </section>
          ) : null}

          {scansOn ? (
            <section style={card} aria-labelledby="recent-scans">
              <div style={cardHead}>
                <h2 id="recent-scans" style={h2}>
                  DPDPA scans
                </h2>
                <Link href={appPath("/dpdpa")} style={link}>
                  All scans
                </Link>
              </div>
              {scans.length === 0 ? <p style={{ margin: 0, ...row, ...muted }}>No scans yet.</p> : null}
              {scans.map((run) => {
                const result = runResult(run);
                return (
                  <Link
                    key={run.jobId}
                    href={scanHref(run)}
                    style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", textDecoration: "none", ...row }}
                  >
                    <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                      <span style={{ font: "600 14px/20px var(--font-mono)", color: "var(--ink)", overflowWrap: "anywhere" }}>{run.site}</span>
                      <span style={muted}>
                        {when(run.createdAt)} · {run.organisationName ?? run.startedBy}
                      </span>
                    </span>
                    <StatusDot color={result.colour}>{run.score !== null ? `${run.score} / 100` : result.text}</StatusDot>
                  </Link>
                );
              })}
            </section>
          ) : null}
        </div>

        <div style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
          <section style={attention.length ? cardSelected : card} aria-labelledby="attention">
            <h2 id="attention" style={h2}>
              Needs attention
            </h2>
            {attention.length === 0 ? (
              <p style={{ margin: 0, ...row, ...muted }}>Nothing needs you right now.</p>
            ) : (
              attention.map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px 16px",
                    ...row,
                  }}
                >
                  <span style={{ flex: "1 1 180px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{item.title}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{item.note}</span>
                  </span>
                  <Link href={item.href} style={link}>
                    {item.action}
                  </Link>
                </div>
              ))
            )}
          </section>

          {queriesOn ? (
            <section style={card} aria-labelledby="open-queries">
              <div style={cardHead}>
                <h2 id="open-queries" style={h2}>
                  Open queries
                </h2>
                <Link href={appPath("/queries")} style={link}>
                  Queries
                </Link>
              </div>
              {openQueries.length === 0 ? <p style={{ margin: 0, ...row, ...muted }}>Nothing open.</p> : null}
              {openQueries.map((query) => (
                <Link key={query.id} href={appPath(`/queries?${new URLSearchParams({ q: query.ref })}`)} style={{ display: "flex", flexDirection: "column", gap: 2, textDecoration: "none", ...row }}>
                  <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 12px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                      {query.ref} {query.topic}
                    </span>
                    <span style={{ font: "500 13px/20px var(--font-sans)", color: "var(--text-muted)" }}>{query.requestedAt ? "Help requested" : statusLabel(query.status)}</span>
                  </span>
                  <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>
                    {query.name || query.email || "Website visitor"} · {QUERY_SOURCES[query.source]}
                  </span>
                </Link>
              ))}
            </section>
          ) : null}

          {uptimeOn ? (
          <section style={card} aria-labelledby="services">
            <div style={cardHead}>
              <h2 id="services" style={h2}>
                Services
              </h2>
              <Link href={appPath("/status")} style={link}>
                Status page
              </Link>
            </div>
            {active.length === 0 ? (
              <p style={{ margin: 0, ...row, ...muted }}>No monitors yet. Add one on Uptime.</p>
            ) : (
              active.map(({ config, data }) => {
                const state = stateOf(config, data);
                return (
                  <div key={config.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, ...row }}>
                    <span style={{ minWidth: 0, font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                      {config.name}
                    </span>
                    <Status tone={state.tone}>{state.text}</Status>
                  </div>
                );
              })
            )}
          </section>
          ) : null}
        </div>
      </div>
    </>,
  );
}
