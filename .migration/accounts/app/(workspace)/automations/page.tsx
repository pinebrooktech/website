import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Automations" };

const rules = [
  {
    name: "Merged pull request closes the card",
    when: "Pull request merged",
    then: "Move to Done, tell the customer",
    last: "Ran Mon",
    on: true,
    bd: "1px solid var(--edge)",
  },
  {
    name: "Incident opens an issue",
    when: "Monitor down, 2 checks",
    then: "Create issue, assign on-call",
    last: "Ran 10:52",
    on: true,
    bd: "1.5px solid var(--primary)",
  },
  {
    name: "Approval reminder",
    when: "Request waiting 36 h",
    then: "Email the approver",
    last: "Ran yesterday",
    on: true,
    bd: "1px solid var(--edge)",
  },
  {
    name: "Guest expiry",
    when: "Guest invite ends",
    then: "Remove access, email project lead",
    last: "Ran 30 Oct",
    on: true,
    bd: "1px solid var(--edge)",
  },
  {
    name: "Leave blocks assignment",
    when: "Assignee is on leave",
    then: "Flag the card, suggest a new owner",
    last: "Ran Wed",
    on: true,
    bd: "1px solid var(--edge)",
  },
  {
    name: "Weekly customer digest",
    when: "Every Friday 17:00",
    then: "Email portal summary to customer admins",
    last: "Never",
    on: false,
    bd: "1px solid var(--edge)",
  },
];

const runs = [
  {
    when: "10:52",
    text: "Incident opens an issue: ACC-153",
    state: {
      text: "OK",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    when: "Wed",
    text: "Leave blocks assignment: ACC-144",
    state: {
      text: "OK",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    when: "Tue",
    text: "Approval reminder: email bounced",
    state: {
      text: "Failed",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
  },
];

export default function AutomationsPage() {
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
            Automations
            <span style={{ color: "var(--accent-text)" }}>.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="primary">New Automation</Button>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Rules</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  aria-pressed="true"
                  style={{
                    minHeight: "44px",
                    padding: "0 16px",
                    border: "1px solid var(--primary)",
                    borderRadius: "var(--radius-full)",
                    background: "var(--primary)",
                    font: "500 14px/20px var(--font-sans)",
                    color: "var(--white)",
                    cursor: "pointer",
                  }}
                >
                  All
                </button>
                <button
                  type="button"
                  aria-pressed="false"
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
                  On
                </button>
                <button
                  type="button"
                  aria-pressed="false"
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
                  Off
                </button>
              </div>
            </div>
            {rules.map((r, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "12px 16px",
                    padding: "16px",
                    border: r.bd,
                    borderRadius: "var(--radius-xl)",
                  }}
                >
                  <div style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{r.name}</span>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                      <span
                        style={{
                          font: "500 12px/16px var(--font-sans)",
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          color: "var(--text-muted)",
                        }}
                      >
                        When
                      </span>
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
                        {r.when}
                      </span>
                      <span
                        style={{
                          font: "500 12px/16px var(--font-sans)",
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          color: "var(--text-muted)",
                        }}
                      >
                        Then
                      </span>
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
                        {r.then}
                      </span>
                    </div>
                  </div>
                  <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{r.last}</span>
                  <input
                    type="checkbox"
                    defaultChecked={r.on}
                    aria-label={r.name}
                    style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                  />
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Incident opens an issue</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="a-trig" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                When
              </label>
              <select
                id="a-trig"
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
                <option>A monitor is down</option>
                <option>A pull request is merged</option>
                <option>An access request is waiting</option>
                <option>A guest invite ends</option>
                <option>On a schedule</option>
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="a-mon" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Monitor
                </label>
                <select
                  id="a-mon"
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
                  <option>Any customer-facing</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="a-for" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  For
                </label>
                <select
                  id="a-for"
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
                  <option>2 checks in a row</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>Then</span>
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
                <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>
                  Create issue in Accounts Core, label incident
                </span>
                <button
                  type="button"
                  aria-label="Remove step"
                  style={{
                    width: "44px",
                    height: "44px",
                    border: "0",
                    background: "transparent",
                    font: "400 18px/20px var(--font-sans)",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  x
                </button>
              </div>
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
                <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>Assign to on-call</span>
                <button
                  type="button"
                  aria-label="Remove step"
                  style={{
                    width: "44px",
                    height: "44px",
                    border: "0",
                    background: "transparent",
                    font: "400 18px/20px var(--font-sans)",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  x
                </button>
              </div>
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
                <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>Publish to status page</span>
                <button
                  type="button"
                  aria-label="Remove step"
                  style={{
                    width: "44px",
                    height: "44px",
                    border: "0",
                    background: "transparent",
                    font: "400 18px/20px var(--font-sans)",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  x
                </button>
              </div>
              <div>
                <Button variant="ghost">Add Step</Button>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="a-run" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Run as
              </label>
              <select
                id="a-run"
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
                <option>Automation service account</option>
              </select>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="primary">Save</Button>
              <Button variant="outline">Test Run</Button>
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
