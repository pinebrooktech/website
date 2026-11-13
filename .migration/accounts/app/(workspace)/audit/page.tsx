import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Audit log" };

const log = [
  {
    when: "12 Nov 11:44",
    actor: "GitHub sync service",
    action: "Updated issue from push",
    target: "ACC-142",
    src: "Sync",
    ip: "n/a",
  },
  {
    when: "12 Nov 11:30",
    actor: "CI agent",
    action: "Called search_issues",
    target: "Accounts MCP server",
    src: "MCP",
    ip: "203.0.113.40",
  },
  {
    when: "12 Nov 10:58",
    actor: "Rahul Bhatt",
    action: "Posted incident update",
    target: "Customer portal slow",
    src: "Web",
    ip: "203.0.113.17",
  },
  {
    when: "12 Nov 10:52",
    actor: "Automation service account",
    action: "Created issue from monitor",
    target: "ACC-153",
    src: "Automation",
    ip: "n/a",
  },
  {
    when: "12 Nov 10:20",
    actor: "Ananya Rawat",
    action: "Requested access",
    target: "Doon Valley Retail",
    src: "Sign-in",
    ip: "198.51.100.8",
  },
  {
    when: "12 Nov 09:14",
    actor: "Priya Negi",
    action: "Called create_issue",
    target: "Accounts MCP server",
    src: "MCP",
    ip: "203.0.113.12",
  },
  {
    when: "12 Nov 09:02",
    actor: "Mohit Semwal",
    action: "Created calendar event",
    target: "Sprint demo",
    src: "Web",
    ip: "203.0.113.21",
  },
  {
    when: "11 Nov 18:40",
    actor: "Priya Negi",
    action: "Approved access request",
    target: "Deepak Tamta",
    src: "Web",
    ip: "203.0.113.12",
  },
  {
    when: "11 Nov 16:05",
    actor: "Priya Negi",
    action: "Changed approval window to 72 hours",
    target: "Security policy",
    src: "Web",
    ip: "203.0.113.12",
  },
  {
    when: "11 Nov 12:31",
    actor: "Mohit Semwal",
    action: "Invited guest until 30 Nov",
    target: "Neha Pant",
    src: "Web",
    ip: "203.0.113.21",
  },
  {
    when: "10 Nov 17:22",
    actor: "Priya Negi",
    action: "Added MCP server",
    target: "Composio Google Calendar",
    src: "Web",
    ip: "203.0.113.12",
  },
  {
    when: "10 Nov 10:03",
    actor: "Priya Negi",
    action: "Reconnected connector",
    target: "GitHub",
    src: "Web",
    ip: "203.0.113.12",
  },
];

export default function AuditPage() {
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
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Admin</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Audit <span style={{ color: "var(--accent-text)" }}>log.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Export CSV</Button>
        </div>
      </header>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
        <label
          style={{
            flex: "1 1 260px",
            maxWidth: "360px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            minHeight: "44px",
            boxSizing: "border-box",
            padding: "0 12px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-xl)",
          }}
        >
          <svg
            aria-hidden
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: "var(--text-muted)" }}
          >
            <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" />
          </svg>
          <input
            type="search"
            aria-label="Search actor, action or target"
            placeholder="Search actor, action or target"
            style={{
              flexGrow: 1,
              minWidth: "0",
              border: "0",
              outline: "0",
              background: "transparent",
              font: "400 14px/20px var(--font-sans)",
              color: "var(--ink)",
            }}
          />
        </label>
        <button
          type="button"
          style={{
            minHeight: "44px",
            padding: "0 16px",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-full)",
            background: "var(--surface-raised)",
            font: "500 14px/20px var(--font-sans)",
            color: "var(--ink)",
            cursor: "pointer",
          }}
        >
          Last 7 days
        </button>
        <button
          type="button"
          style={{
            minHeight: "44px",
            padding: "0 16px",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-full)",
            background: "var(--surface-raised)",
            font: "500 14px/20px var(--font-sans)",
            color: "var(--ink)",
            cursor: "pointer",
          }}
        >
          Actor
        </button>
        <button
          type="button"
          style={{
            minHeight: "44px",
            padding: "0 16px",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-full)",
            background: "var(--surface-raised)",
            font: "500 14px/20px var(--font-sans)",
            color: "var(--ink)",
            cursor: "pointer",
          }}
        >
          Area
        </button>
        <button
          type="button"
          style={{
            minHeight: "44px",
            padding: "0 16px",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-full)",
            background: "var(--surface-raised)",
            font: "500 14px/20px var(--font-sans)",
            color: "var(--ink)",
            cursor: "pointer",
          }}
        >
          Source
        </button>
      </div>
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
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: "1000px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "120px minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1.1fr) 110px 120px",
                gap: "16px",
                padding: "8px 0",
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
                Time
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Actor
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Action
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Target
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Source
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                IP address
              </span>
            </div>
            {log.map((l, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "120px minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1.1fr) 110px 120px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{l.when}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{l.actor}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{l.action}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{l.target}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: "var(--radius-full)",
                        border: "1px solid var(--edge)",
                        font: "400 12px/16px var(--font-mono)",
                        color: "var(--ink)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {l.src}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{l.ip}</span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            paddingTop: "12px",
            borderTop: "1px solid var(--rule)",
          }}
        >
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>Showing 12 of 1,284</span>
          <div style={{ display: "flex", gap: "8px" }}>
            <Button variant="outline">Previous</Button>
            <Button variant="outline">Next</Button>
          </div>
        </div>
      </section>
    </main>
  );
}
