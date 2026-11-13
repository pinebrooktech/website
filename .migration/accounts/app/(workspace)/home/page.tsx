import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Home" };

const work = [
  {
    key: "ACC-142",
    title: "Approval window expiry job and reminder email",
    project: "Accounts Core",
    state: {
      text: "In progress",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
  },
  {
    key: "ACC-136",
    title: "Google sign-in: domain allow list check",
    project: "Accounts Core",
    state: {
      text: "In review",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    key: "BIL-58",
    title: "Invoice PDF shows wrong GST state code",
    project: "Billing Revamp",
    state: {
      text: "In review",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    key: "ACC-151",
    title: "Export ledger to CSV with GST columns",
    project: "Accounts Core",
    state: {
      text: "Backlog",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
  },
  {
    key: "WHS-22",
    title: "Retry stock webhook after timeout",
    project: "Warehouse Sync",
    state: {
      text: "Backlog",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
  },
];

const feed = [
  {
    when: "11:44",
    text: "Rahul Bhatt pushed to ACC-142 on GitHub.",
  },
  {
    when: "10:52",
    text: "Monitor Customer portal changed to Degraded.",
  },
  {
    when: "10:20",
    text: "Ananya Rawat requested access to Doon Valley Retail.",
  },
  {
    when: "09:10",
    text: "ACC-142 moved to In progress by GitHub sync.",
  },
  {
    when: "09:02",
    text: "Mohit Semwal added Sprint demo to the team calendar.",
  },
];

const alerts = [
  {
    title: "Customer portal is degraded",
    sub: "Incident open since 10:52",
    cta: "Open incident",
    href: "/uptime",
  },
  {
    title: "Karan Joshi is waiting for approval",
    sub: "Request expires in 9 h",
    cta: "Review",
    href: "/members",
  },
  {
    title: "ACC-133 has a sync conflict",
    sub: "Edited on GitHub and on the board",
    cta: "Resolve",
    href: "/connectors/github",
  },
];

const agenda = [
  {
    time: "10:00",
    title: "Stand-up",
    sub: "Accounts Core team",
  },
  {
    time: "12:00",
    title: "Busy",
    sub: "From your Google calendar",
  },
  {
    time: "15:30",
    title: "Incident review: portal latency",
    sub: "Rahul Bhatt, Mohit Semwal",
  },
];

export default function HomePage() {
  return (
    <main
      data-theme="light"
      style={{
        flex: "999 1 560px",
        minWidth: "0",
        boxSizing: "border-box",
        padding: "32px",
        background: "var(--surface)",
        color: "var(--text)",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>PineBrook Technologies</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Good morning, <span style={{ color: "var(--accent-text)" }}>Priya.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">New Event</Button>
          <Button variant="primary">New Issue</Button>
        </div>
      </header>
      <section style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
        <Link
          href="/members"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              font: "500 12px/16px var(--font-sans)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            Access requests
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>3</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>1 expires in 9 h</span>
        </Link>
        <Link
          href="/issues"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              font: "500 12px/16px var(--font-sans)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            Assigned to you
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>5</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>2 in review</span>
        </Link>
        <Link
          href="/uptime"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              font: "500 12px/16px var(--font-sans)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            Services up
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>6 of 7</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>Customer portal degraded</span>
        </Link>
        <Link
          href="/connectors"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              font: "500 12px/16px var(--font-sans)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            Connectors
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>5 healthy</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>1 sync conflict</span>
        </Link>
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "24px" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>My work</h2>
              <Link href="/issues" style={{ font: "500 14px/20px var(--font-sans)" }}>
                All issues
              </Link>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "620px", display: "flex", flexDirection: "column" }}>
                <div style={{ display: "grid", gridTemplateColumns: "84px minmax(0, 1fr) 150px 120px", gap: "16px", padding: "8px 0" }}>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Key
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Issue
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Project
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Status
                  </span>
                </div>
                {work.map((w, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "84px minmax(0, 1fr) 150px 120px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{w.key}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <Link
                          href="/issues/acc-142"
                          style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", textDecoration: "none" }}
                        >
                          {w.title}
                        </Link>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{w.project}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "var(--radius-full)",
                            border: `1px solid ${w.state.bd}`,
                            background: w.state.bg,
                            font: "600 13px/20px var(--font-sans)",
                            color: w.state.fg,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {w.state.text}
                        </span>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Recent activity</h2>
              <Link href="/audit" style={{ font: "500 14px/20px var(--font-sans)" }}>
                Audit log
              </Link>
            </div>
            {feed.map((f, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
                  <span style={{ flexShrink: 0, width: "56px", font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                    {f.when}
                  </span>
                  <span style={{ minWidth: "0", font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{f.text}</span>
                </div>
              </Fragment>
            ))}
          </section>
        </div>
        <div style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1.5px solid var(--primary)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Needs attention</h2>
            {alerts.map((a, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px 16px",
                    paddingTop: "12px",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <span style={{ flex: "1 1 180px", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{a.title}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{a.sub}</span>
                  </span>
                  <Link href={a.href} style={{ font: "500 14px/20px var(--font-sans)", padding: "12px 0" }}>
                    {a.cta}
                  </Link>
                </div>
              </Fragment>
            ))}
          </section>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Today, Thu 12 Nov</h2>
              <Link href="/calendar" style={{ font: "500 14px/20px var(--font-sans)" }}>
                Calendar
              </Link>
            </div>
            {agenda.map((e, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
                  <span style={{ flexShrink: 0, width: "48px", font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>
                    {e.time}
                  </span>
                  <span style={{ minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{e.title}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{e.sub}</span>
                  </span>
                </div>
              </Fragment>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
