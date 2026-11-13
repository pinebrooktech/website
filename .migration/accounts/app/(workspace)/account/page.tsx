import { Fragment } from "react";
import { Button } from "@/components/Button";

import { signOut } from "@/auth";

export const metadata = { title: "My account" };

const g = {
  text: "Connected",
  bg: "var(--white)",
  fg: "var(--link)",
  bd: "var(--edge)",
};

const cal = {
  text: "In sync",
  bg: "var(--white)",
  fg: "var(--link)",
  bd: "var(--edge)",
};

const notif = [
  {
    label: "An issue is assigned to me",
    app: true,
    mail: true,
    digest: false,
  },
  {
    label: "Someone mentions me",
    app: true,
    mail: true,
    digest: false,
  },
  {
    label: "An access request needs my approval",
    app: true,
    mail: true,
    digest: false,
  },
  {
    label: "A monitor goes down",
    app: true,
    mail: true,
    digest: false,
  },
  {
    label: "A sync conflict needs a decision",
    app: true,
    mail: false,
    digest: true,
  },
  {
    label: "A customer raises a request",
    app: true,
    mail: false,
    digest: true,
  },
];

const sessions = [
  {
    name: "Chrome on macOS",
    sub: "This device. Dehradun. Active now",
  },
  {
    name: "Safari on iPhone",
    sub: "Dehradun. Yesterday 21:14",
  },
];

const clients = [
  {
    name: "Desktop assistant",
    sub: "6 tools. Used 10 min ago",
  },
  {
    name: "Code editor",
    sub: "4 tools. Used Mon",
  },
];

async function leave() {
  "use server";
  await signOut({ redirectTo: "/signin" });
}

export default function ProfilePage() {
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
            My <span style={{ color: "var(--accent-text)" }}>account.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <form action={leave}>
            <Button type="submit" variant="outline">
              Sign Out
            </Button>
          </form>
          <Button variant="primary">Save Changes</Button>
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
              <span
                style={{
                  flexShrink: 0,
                  borderRadius: "var(--radius-full)",
                  background: "var(--surface-contrast)",
                  color: "var(--white)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  font: "600 12px/16px var(--font-sans)",
                  width: "64px",
                  height: "64px",
                  fontSize: "20px",
                }}
              >
                PN
              </span>
              <div style={{ flex: "1 1 240px", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{ font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Priya Negi</span>
                <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>priya@pinebrook.example</span>
              </div>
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
                Admin
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="p-name" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Display name
                </label>
                <input
                  id="p-name"
                  type="text"
                  defaultValue="Priya Negi"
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
                <label htmlFor="p-title" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Job title
                </label>
                <input
                  id="p-title"
                  type="text"
                  defaultValue="Engineering Manager"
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
                <label htmlFor="p-tz" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Time zone
                </label>
                <select
                  id="p-tz"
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
                  <option>Asia/Kolkata (IST)</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="p-start" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Start page
                </label>
                <select
                  id="p-start"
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
                  <option>Home</option>
                  <option>Board</option>
                  <option>Calendar</option>
                </select>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Notifications</h2>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "520px", display: "flex", flexDirection: "column" }}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 70px 70px 70px", gap: "16px", padding: "8px 0" }}>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Tell me when
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    In app
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Email
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Digest
                  </span>
                </div>
                {notif.map((n, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) 70px 70px 70px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{n.label}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <input
                          type="checkbox"
                          defaultChecked={n.app}
                          aria-label="In app"
                          style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                        />
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <input
                          type="checkbox"
                          defaultChecked={n.mail}
                          aria-label="Email"
                          style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                        />
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <input
                          type="checkbox"
                          defaultChecked={n.digest}
                          aria-label="Digest"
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Signed-in devices</h2>
            {sessions.map((s, index) => (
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
                  <span style={{ flex: "1 1 200px", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{s.name}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{s.sub}</span>
                  </span>
                  <Button variant="ghost">Sign Out</Button>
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
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Google account</h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${g.bd}`,
                  background: g.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: g.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {g.text}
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
              <span style={{ color: "var(--text-muted)" }}>Signed in as</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>
                priya@pinebrook.example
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
              <span style={{ color: "var(--text-muted)" }}>2-step verification</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>On</span>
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
              <span style={{ color: "var(--text-muted)" }}>Last sign-in</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Today 09:01</span>
            </div>
          </section>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Google Calendar</h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${cal.bd}`,
                  background: cal.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: cal.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {cal.text}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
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
                Add team events to my Google calendar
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
                Show my Google events as Busy to the team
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
                <input type="checkbox" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Add my approved leave to Google
              </label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="p-cal" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Calendar
              </label>
              <select
                id="p-cal"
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
                <option>priya@pinebrook.example</option>
                <option>Team (shared)</option>
              </select>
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
              <span style={{ color: "var(--text-muted)" }}>Last sync</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>4 min ago</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="outline">Sync Now</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>MCP clients</h2>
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
        </div>
      </div>
    </main>
  );
}
