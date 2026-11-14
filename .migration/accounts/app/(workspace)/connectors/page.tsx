import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Connectors" };

const composio = {
  text: "Healthy",
  bg: "var(--white)",
  fg: "var(--link)",
  bd: "var(--edge)",
};

const connectors = [
  {
    name: "GitHub",
    via: "Through Composio",
    state: {
      text: "Connected",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    account: "pinebrook-sync-bot",
    used: "Issue sync, 4 projects",
    last: "2 min ago",
    scopes: ["issues: read/write", "pull requests: read", "webhooks"],
    cta: "Configure",
    href: "/connectors/github",
  },
  {
    name: "Google Calendar",
    via: "Through Composio",
    state: {
      text: "Connected",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    account: "11 members",
    used: "Team calendar",
    last: "4 min ago",
    scopes: ["events: read/write", "free/busy"],
    cta: "Configure",
    href: "/calendar",
  },
  {
    name: "Google sign-in",
    via: "Direct OAuth",
    state: {
      text: "Connected",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    account: "Client ••••7c1e",
    used: "Sign-in, domain check",
    last: "Just now",
    scopes: ["openid", "email", "profile"],
    cta: "Configure",
    href: "/security",
  },
  {
    name: "Google Directory",
    via: "Through Composio",
    state: {
      text: "Not connected",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    account: "None",
    used: "Teams and managers",
    last: "Never",
    scopes: ["directory: read"],
    cta: "Connect",
    href: "#",
  },
  {
    name: "Email",
    via: "In-house SMTP relay",
    state: {
      text: "Connected",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    account: "no-reply@pinebrook.example",
    used: "Notifications, digests",
    last: "6 min ago",
    scopes: ["send"],
    cta: "Configure",
    href: "/settings",
  },
  {
    name: "MCP servers",
    via: "In-house and through Composio",
    state: {
      text: "4 running",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    account: "3 clients",
    used: "Assistants and agents",
    last: "10 min ago",
    scopes: ["tools: 14"],
    cta: "Configure",
    href: "/mcp",
  },
];

const hooks = [
  {
    url: "https://hooks.doonretail.example/pinebrook",
    events: "Issue status, incidents",
    state: {
      text: "Active",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "09:10",
  },
  {
    url: "https://ops.pinebrook.example/hooks/uptime",
    events: "Monitor state",
    state: {
      text: "Failing",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
    last: "10:52",
  },
];

export default function ConnectorsPage() {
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
            Connectors
            <span style={{ color: "var(--accent-text)" }}>.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="primary">Add Connector</Button>
        </div>
      </header>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "16px" }}>
        {connectors.map((c, index) => (
          <Fragment key={index}>
            <section
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                padding: "24px",
                background: "var(--surface-raised)",
                border: "1px solid var(--edge)",
                borderRadius: "var(--radius-2xl)",
                minWidth: "0",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>{c.name}</h2>
                <span
                  style={{
                    display: "inline-block",
                    padding: "4px 12px",
                    borderRadius: "var(--radius-full)",
                    border: `1px solid ${c.state.bd}`,
                    background: c.state.bg,
                    font: "600 13px/20px var(--font-sans)",
                    color: c.state.fg,
                    whiteSpace: "nowrap",
                  }}
                >
                  {c.state.text}
                </span>
              </div>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{c.via}</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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
                  <span style={{ color: "var(--text-muted)" }}>Account</span>
                  <span
                    style={{
                      font: "500 13px/20px var(--font-mono)",
                      color: "var(--ink)",
                      textAlign: "right",
                      minWidth: 0,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {c.account}
                  </span>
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
                  <span style={{ color: "var(--text-muted)" }}>Used by</span>
                  <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>{c.used}</span>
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
                  <span style={{ color: "var(--text-muted)" }}>Last activity</span>
                  <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>{c.last}</span>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {c.scopes.map((s, index) => (
                  <Fragment key={index}>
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
                      {s}
                    </span>
                  </Fragment>
                ))}
              </div>
              <Link
                href={c.href}
                style={{
                  alignSelf: "flex-start",
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: "40px",
                  padding: "0 24px",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-lg)",
                  textDecoration: "none",
                  font: "500 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                {c.cta}
              </Link>
            </section>
          </Fragment>
        ))}
      </div>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Outgoing webhooks</h2>
              <Button variant="outline">Add Endpoint</Button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "640px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr) 110px 100px",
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
                    Endpoint
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Events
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
                    Last delivery
                  </span>
                </div>
                {hooks.map((h, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr) 110px 100px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            font: "500 13px/20px var(--font-mono)",
                            color: "var(--ink)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            display: "block",
                          }}
                        >
                          {h.url}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{h.events}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "var(--radius-full)",
                            border: `1px solid ${h.state.bd}`,
                            background: h.state.bg,
                            font: "600 13px/20px var(--font-sans)",
                            color: h.state.fg,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {h.state.text}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{h.last}</span>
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Composio workspace</h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${composio.bd}`,
                  background: composio.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: composio.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {composio.text}
              </span>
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
              <span style={{ color: "var(--text-muted)" }}>API key</span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "13px",
                  color: "var(--ink)",
                  textAlign: "right",
                  minWidth: 0,
                  overflowWrap: "anywhere",
                }}
              >
                ck_live_••••••4f2a
              </span>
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
              <span style={{ color: "var(--text-muted)" }}>Key rotated</span>
              <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>31 Oct 2026</span>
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
              <span style={{ color: "var(--text-muted)" }}>Auth configs</span>
              <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>3</span>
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
              <span style={{ color: "var(--text-muted)" }}>Connected accounts</span>
              <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>5</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="outline">Rotate Key</Button>
              <Button variant="ghost">Test Connection</Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
