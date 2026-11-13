import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Add MCP server" };

const tools = [
  {
    name: "list_issues",
    does: "List issues in a repository",
    access: "read",
    on: true,
  },
  {
    name: "get_issue",
    does: "Read one issue with comments",
    access: "read",
    on: true,
  },
  {
    name: "create_issue",
    does: "Open a new issue",
    access: "write",
    on: true,
  },
  {
    name: "update_issue",
    does: "Edit state, labels or assignees",
    access: "write",
    on: true,
  },
  {
    name: "list_pull_requests",
    does: "List pull requests",
    access: "read",
    on: true,
  },
  {
    name: "get_pull_request",
    does: "Read one pull request",
    access: "read",
    on: true,
  },
  {
    name: "merge_pull_request",
    does: "Merge a pull request",
    access: "write",
    on: false,
  },
];

export default function McpSetupPage() {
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
            <Link href="/mcp">MCP servers</Link> / Add server
          </span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Add a <span style={{ color: "var(--accent-text)" }}>server.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }} />
      </header>
      <ol
        style={{
          margin: "0",
          padding: "0",
          listStyle: "none",
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "12px",
        }}
      >
        <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--primary)" }}>
          <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>01</span>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Server</span>
        </li>
        <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--primary)" }}>
          <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>02</span>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Authentication</span>
        </li>
        <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--primary)" }}>
          <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>03</span>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Tools</span>
        </li>
        <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--rule)" }}>
          <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>04</span>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Access</span>
        </li>
      </ol>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Server</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="m-name" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Name
                </label>
                <input
                  id="m-name"
                  type="text"
                  defaultValue="Composio GitHub"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="m-desc" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Description
                </label>
                <input
                  id="m-desc"
                  type="text"
                  defaultValue="Issues and pull requests"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                />
              </div>
            </div>
            <fieldset style={{ margin: "0", padding: "0", border: "0", display: "flex", flexWrap: "wrap", gap: "0 24px" }}>
              <legend style={{ padding: "0", font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>Transport</legend>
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
                  name="tr"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Streamable HTTP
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
                <input type="radio" name="tr" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                SSE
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
                <input type="radio" name="tr" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                stdio, local command
              </label>
            </fieldset>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="m-url" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Server URL
              </label>
              <input
                id="m-url"
                type="text"
                defaultValue="[COMPOSIO MCP URL]/github"
                placeholder=""
                style={{
                  minHeight: "44px",
                  boxSizing: "border-box",
                  padding: "0 12px",
                  background: "var(--surface)",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-xl)",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "13px",
                }}
              />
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Authentication</h2>
            <fieldset style={{ margin: "0", padding: "0", border: "0", display: "flex", flexWrap: "wrap", gap: "0 24px" }}>
              <legend style={{ padding: "0", font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>Method</legend>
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
                  name="au"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                OAuth through Composio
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
                <input type="radio" name="au" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                API key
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
                <input type="radio" name="au" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                None
              </label>
            </fieldset>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="m-acct" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Connected account
                </label>
                <select
                  id="m-acct"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>pinebrook-sync-bot (GitHub)</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="m-ent" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Runs as
                </label>
                <select
                  id="m-ent"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>The signed-in member</option>
                  <option>Service account</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
              <Button variant="outline">Test Connection</Button>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--accent-text)" }}>Connected. 31 tools found.</span>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Tools</h2>
              <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>6 of 31 selected</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "560px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "44px minmax(0, 1fr) minmax(0, 1.4fr) 70px",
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
                    On
                  </span>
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
                </div>
                {tools.map((t, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "44px minmax(0, 1fr) minmax(0, 1.4fr) 70px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <input
                          type="checkbox"
                          defaultChecked={t.on}
                          aria-label={t.name}
                          style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                        />
                      </div>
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
              border: "1.5px solid var(--primary)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Access</h2>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>Roles that can use this server</span>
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
                  type="checkbox"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Owner and Admin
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
                <input
                  type="checkbox"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Project lead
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
                <input
                  type="checkbox"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Member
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
                <input type="checkbox" disabled style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Customer viewer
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
                <input type="checkbox" disabled style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Guest
              </label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="m-proj" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Projects
              </label>
              <select
                id="m-proj"
                style={{
                  minHeight: "44px",
                  boxSizing: "border-box",
                  padding: "0 12px",
                  background: "var(--surface)",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-xl)",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                <option>All linked projects</option>
                <option>Accounts Core only</option>
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", paddingTop: "8px", borderTop: "1px solid var(--rule)" }}>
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
                  type="checkbox"
                  defaultChecked
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Ask before running write tools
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
                <input
                  type="checkbox"
                  defaultChecked
                  disabled
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Log every call to the audit log
              </label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="m-rate" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Rate limit
              </label>
              <select
                id="m-rate"
                style={{
                  minHeight: "44px",
                  boxSizing: "border-box",
                  padding: "0 12px",
                  background: "var(--surface)",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-xl)",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                <option>120 calls per minute</option>
                <option>60 calls per minute</option>
                <option>30 calls per minute</option>
              </select>
            </div>
          </section>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <Button variant="primary">Save Server</Button>
            <Link
              href="/mcp"
              style={{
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
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
