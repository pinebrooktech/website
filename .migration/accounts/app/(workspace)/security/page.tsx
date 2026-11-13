import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Security policy" };

const svc = [
  {
    name: "GitHub sync service",
    sub: "Issues read/write. Used 2 min ago",
  },
  {
    name: "Automation service account",
    sub: "Issues, incidents, email. Used 10:52",
  },
  {
    name: "CI agent",
    sub: "MCP, 3 read tools. Used 11:30",
  },
];

export default function PolicyPage() {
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
            Security <span style={{ color: "var(--accent-text)" }}>policy.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Discard</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Sign-in</h2>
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
                  disabled
                  style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                />
                Google sign-in only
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
                Require 2-step verification on the Google account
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
                Block personal Gmail accounts for the internal team
              </label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>Internal team domains</span>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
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
                  pinebrook.example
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
                  pinebrook.co.example
                </span>
                <Button variant="ghost">Add Domain</Button>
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
              border: "1.5px solid var(--primary)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Sign-up approval</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-pre" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Pre-approved accounts get
                </label>
                <select
                  id="s-pre"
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
                  <option>Member</option>
                  <option>No role until assigned</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-else" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Everyone else
                </label>
                <select
                  id="s-else"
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
                  <option>Waits for approval</option>
                  <option>Is blocked</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-win" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Approval window
                </label>
                <select
                  id="s-win"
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
                  <option>72 hours</option>
                  <option>48 hours</option>
                  <option>24 hours</option>
                  <option>7 days</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-rem" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Remind the approver after
                </label>
                <select
                  id="s-rem"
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
                  <option>36 hours</option>
                  <option>24 hours</option>
                  <option>No reminder</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-appr" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Approvers
                </label>
                <select
                  id="s-appr"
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
                  <option>Organisation admins</option>
                  <option>PineBrook admins only</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-exp" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  When a request expires
                </label>
                <select
                  id="s-exp"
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
                  <option>Requester can ask again</option>
                  <option>Block for 7 days</option>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Guests</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-gmax" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Longest invite
                </label>
                <select
                  id="s-gmax"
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
                  <option>30 days</option>
                  <option>14 days</option>
                  <option>90 days</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="s-gwho" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Who can invite
                </label>
                <select
                  id="s-gwho"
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
                  <option>Project leads and admins</option>
                  <option>Admins only</option>
                </select>
              </div>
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
                Guests can see pull request links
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
                Guests can download attachments
              </label>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Sessions</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="s-len" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Session length
              </label>
              <select
                id="s-len"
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
                <option>12 hours</option>
                <option>8 hours</option>
                <option>24 hours</option>
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="s-idle" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Sign out when idle for
              </label>
              <select
                id="s-idle"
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
                <option>60 minutes</option>
                <option>30 minutes</option>
                <option>Never</option>
              </select>
            </div>
            <div>
              <Button variant="outline">Sign Out Everyone</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Service accounts</h2>
            {svc.map((s, index) => (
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
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{s.name}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{s.sub}</span>
                  </span>
                  <Button variant="ghost">Rotate</Button>
                </div>
              </Fragment>
            ))}
            <div>
              <Button variant="outline">New Service Account</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Data</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="s-ret" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Keep audit log for
              </label>
              <select
                id="s-ret"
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
                <option>1 year</option>
                <option>2 years</option>
                <option>5 years</option>
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="s-reg" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Data region
              </label>
              <select
                id="s-reg"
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
                <option>India (Mumbai)</option>
              </select>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
