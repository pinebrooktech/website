import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "GitHub sync" };

const conn = {
  text: "Connected",
  bg: "var(--white)",
  fg: "var(--link)",
  bd: "var(--edge)",
};

const repos = [
  {
    repo: "pinebrook/accounts-core",
    project: "Accounts Core",
    state: {
      text: "In sync",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "2 min ago",
  },
  {
    repo: "pinebrook/billing",
    project: "Billing Revamp",
    state: {
      text: "In sync",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "2 min ago",
  },
  {
    repo: "pinebrook/whs-sync",
    project: "Warehouse Sync",
    state: {
      text: "1 conflict",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
    last: "14 min ago",
  },
  {
    repo: "pinebrook/farm-ledger",
    project: "Farm Ledger",
    state: {
      text: "Paused",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    last: "3 Nov",
  },
];

const map = [
  {
    gh: "Issue open, no assignee",
    col: "Backlog",
    back: "Remove assignees",
  },
  {
    gh: "Issue open, assigned",
    col: "In progress",
    back: "Assign the card owner",
  },
  {
    gh: "Pull request linked",
    col: "In review",
    back: "No change on GitHub",
  },
  {
    gh: "Issue closed, completed",
    col: "Done",
    back: "Close as completed",
  },
  {
    gh: "Issue closed, not planned",
    col: "Archived",
    back: "Close as not planned",
  },
];

const runs = [
  {
    when: "11:44",
    text: "Push on #318",
    state: {
      text: "OK",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    when: "11:30",
    text: "46 issues checked, 2 updated",
    state: {
      text: "OK",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    when: "10:52",
    text: "ACC-133 edited on both sides",
    state: {
      text: "Conflict",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
  },
  {
    when: "09:10",
    text: "#318 assigned",
    state: {
      text: "OK",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
];

export default function SyncPage() {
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
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
            <Link href="/connectors">Connectors</Link> / GitHub
          </span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            GitHub <span style={{ color: "var(--accent-text)" }}>sync.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Pause Sync</Button>
          <Button variant="primary">Sync Now</Button>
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
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Repositories</h2>
              <Button variant="outline">Link Repository</Button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "640px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr) 110px 120px 110px",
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
                    Repository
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
                    Visibility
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
                    Last sync
                  </span>
                </div>
                {repos.map((r, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr) 110px 120px 110px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{r.repo}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{r.project}</span>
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
                          private
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "var(--radius-full)",
                            border: `1px solid ${r.state.bd}`,
                            background: r.state.bg,
                            font: "600 13px/20px var(--font-sans)",
                            color: r.state.fg,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {r.state.text}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{r.last}</span>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Status mapping</h2>
              <Button variant="ghost">Reset to Default</Button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "640px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) 130px minmax(0, 1.2fr)", gap: "16px", padding: "8px 0" }}
                >
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    GitHub state
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Board column
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    When a card is moved here
                  </span>
                </div>
                {map.map((m, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1.2fr) 130px minmax(0, 1.2fr)",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{m.gh}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "var(--radius-full)",
                            border: "1px solid var(--edge)",
                            background: "var(--surface-alt)",
                            font: "500 13px/20px var(--font-sans)",
                            color: "var(--ink)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {m.col}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{m.back}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
            <fieldset
              style={{
                margin: "0",
                padding: "16px 0 0",
                border: "0",
                borderTop: "1px solid var(--rule)",
                display: "flex",
                flexWrap: "wrap",
                gap: "0 24px",
              }}
            >
              <legend style={{ padding: "0", font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                If both sides change the same issue
              </legend>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  minHeight: "44px",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                <input
                  type="radio"
                  name="win"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                GitHub wins
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  minHeight: "44px",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                <input type="radio" name="win" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Board wins
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  minHeight: "44px",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                <input type="radio" name="win" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Ask the project lead
              </label>
            </fieldset>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Connection</h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${conn.bd}`,
                  background: conn.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: conn.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {conn.text}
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
              <span style={{ color: "var(--text-muted)" }}>Connector</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Composio, GitHub</span>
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
              <span style={{ color: "var(--text-muted)" }}>Connected as</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>
                pinebrook-sync-bot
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
              <span style={{ color: "var(--text-muted)" }}>Authorised by</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Priya Negi</span>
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
              <span style={{ color: "var(--text-muted)" }}>Token</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Valid, checked hourly</span>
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
                issues: read/write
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
                pull requests: read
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
                webhooks: read/write
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="outline">Reconnect</Button>
              <Button variant="ghost">Disconnect</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Recent runs</h2>
            {runs.map((r, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
                  <span style={{ flexShrink: 0, width: "44px", font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                    {r.when}
                  </span>
                  <span style={{ flexGrow: 1, minWidth: "0", font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{r.text}</span>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "4px 12px",
                      borderRadius: "var(--radius-full)",
                      border: `1px solid ${r.state.bd}`,
                      background: r.state.bg,
                      font: "600 13px/20px var(--font-sans)",
                      color: r.state.fg,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.state.text}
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
