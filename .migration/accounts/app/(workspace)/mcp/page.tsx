import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "MCP servers" };

const own = {
  text: "Running",
  bg: "var(--white)",
  fg: "var(--link)",
  bd: "var(--edge)",
};

const tools = [
  {
    name: "list_projects",
    does: "Projects the caller can see",
    access: "read",
    role: "Member",
    on: true,
  },
  {
    name: "search_issues",
    does: "Find issues by text, status or assignee",
    access: "read",
    role: "Member",
    on: true,
  },
  {
    name: "create_issue",
    does: "Open an issue in a project",
    access: "write",
    role: "Member",
    on: true,
  },
  {
    name: "move_issue",
    does: "Change status or assignee",
    access: "write",
    role: "Project lead",
    on: true,
  },
  {
    name: "list_calendar_events",
    does: "Team events and who is out",
    access: "read",
    role: "Member",
    on: true,
  },
  {
    name: "get_uptime",
    does: "Monitor states and open incidents",
    access: "read",
    role: "Member",
    on: true,
  },
  {
    name: "post_incident_update",
    does: "Add an update to an incident",
    access: "write",
    role: "Admin",
    on: false,
  },
  {
    name: "approve_access_request",
    does: "Approve or decline a request",
    access: "write",
    role: "Admin",
    on: false,
  },
];

const servers = [
  {
    name: "Composio GitHub",
    url: "[COMPOSIO MCP URL]/github",
    auth: "Composio OAuth",
    tools: "6 of 31",
    state: {
      text: "Running",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "2 min ago",
  },
  {
    name: "Composio Google Calendar",
    url: "[COMPOSIO MCP URL]/googlecalendar",
    auth: "Composio OAuth",
    tools: "4 of 12",
    state: {
      text: "Running",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "4 min ago",
  },
  {
    name: "Docs search",
    url: "https://docs.pinebrook.example/mcp",
    auth: "API key",
    tools: "2 of 2",
    state: {
      text: "Running",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "Yesterday",
  },
  {
    name: "Log reader",
    url: "stdio: pb-logs-mcp",
    auth: "None, local",
    tools: "3 of 3",
    state: {
      text: "Stopped",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    last: "2 Nov",
  },
];

const clients = [
  {
    name: "Priya Negi",
    sub: "Desktop assistant, 6 tools, 10 min ago",
  },
  {
    name: "Rahul Bhatt",
    sub: "Code editor, 6 tools, 1 h ago",
  },
  {
    name: "CI agent",
    sub: "Service account, 3 tools, 11:30",
  },
];

export default function McpPage() {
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
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Operations</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            MCP <span style={{ color: "var(--accent-text)" }}>servers.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Link
            href="/mcp/new"
            style={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: "40px",
              padding: "0 24px",
              borderRadius: "var(--radius-lg)",
              background: "var(--primary)",
              boxShadow: "var(--shadow-glow)",
              textDecoration: "none",
              font: "500 14px/20px var(--font-sans)",
              color: "var(--white)",
            }}
          >
            Add Server
          </Link>
        </div>
      </header>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "24px" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Accounts MCP server</h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${own.bd}`,
                  background: own.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: own.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {own.text}
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
              <code
                style={{
                  flex: "1 1 280px",
                  minWidth: "0",
                  padding: "12px",
                  borderRadius: "var(--radius-xl)",
                  background: "var(--surface-alt)",
                  font: "500 13px/20px var(--font-mono)",
                  color: "var(--ink)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                https://accounts.pinebrook.example/mcp
              </code>
              <Button variant="outline">Copy URL</Button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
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
                Streamable HTTP
              </span>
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
                OAuth, Google sign-in
              </span>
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
                Calls follow the caller&apos;s role
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "720px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1.4fr) 70px 150px 44px",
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
                    Tool
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Does
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Access
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Minimum role
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    On
                  </span>
                </div>
                {tools.map((t, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1.4fr) 70px 150px 44px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{t.name}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{t.does}</span>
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
                          {t.access}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <select
                          aria-label="Minimum role"
                          style={{
                            minHeight: "44px",
                            boxSizing: "border-box",
                            padding: "0 12px",
                            background: "var(--surface)",
                            border: "1px solid var(--edge)",
                            borderRadius: "var(--radius-xl)",
                            font: "400 14px/20px var(--font-sans)",
                            color: "var(--ink)",
                            width: "100%",
                          }}
                        >
                          <option>{t.role}</option>
                        </select>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <input
                          type="checkbox"
                          defaultChecked={t.on}
                          aria-label={t.name}
                          style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                        />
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Connected servers</h2>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "760px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.3fr) 120px 70px 110px 90px",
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
                    Server
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Address
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Auth
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Tools
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    State
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Last used
                  </span>
                </div>
                {servers.map((s, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.3fr) 120px 70px 110px 90px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <Link
                          href="/mcp/new"
                          style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", textDecoration: "none" }}
                        >
                          {s.name}
                        </Link>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            font: "400 13px/20px var(--font-mono)",
                            color: "var(--text-muted)",
                            display: "block",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {s.url}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{s.auth}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{s.tools}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "var(--radius-full)",
                            border: `1px solid ${s.state.bd}`,
                            background: s.state.bg,
                            font: "600 13px/20px var(--font-sans)",
                            color: s.state.fg,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {s.state.text}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{s.last}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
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
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Clients</h2>
            {clients.map((c, index) => (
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
                  <span style={{ flex: "1 1 160px", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{c.name}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{c.sub}</span>
                  </span>
                  <Button variant="ghost">Revoke</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Client configuration</h2>
            <pre
              style={{
                margin: "0",
                padding: "16px",
                borderRadius: "var(--radius-xl)",
                background: "var(--surface-contrast)",
                color: "var(--white)",
                font: "400 13px/20px var(--font-mono)",
                overflowX: "auto",
              }}
            >
              {'{\n  "mcpServers": {\n    "pinebrook-accounts": {\n      "url": "https://accounts.pinebrook.example/mcp"\n    }\n  }\n}'}
            </pre>
            <div>
              <Button variant="outline">Copy</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Limits</h2>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Calls per client</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>120 per minute</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Write tools</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Ask before running</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Logging</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Every call, audit log</span>
            </div>
            <div>
              <Button variant="ghost">Edit Limits</Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
