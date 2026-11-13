import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Issue detail" };

const fields = [
  {
    k: "Status",
    v: "In progress",
  },
  {
    k: "Assignee",
    v: "Priya Negi",
  },
  {
    k: "Sprint",
    v: "Sprint 14",
  },
  {
    k: "Label",
    v: "Feature, Auth",
  },
  {
    k: "Reporter",
    v: "Rohit Bisht (customer)",
  },
  {
    k: "Due",
    v: "Fri 20 Nov",
  },
];

const events = [
  {
    when: "Today 11:42",
    src: "GitHub",
    bg: "var(--surface-alt)",
    text: "Commit pushed to feat/approval-expiry by priya-negi.",
  },
  {
    when: "Today 09:10",
    src: "Sync",
    bg: "var(--surface-alt)",
    text: "Assignee set on GitHub. Moved from Backlog to In progress.",
  },
  {
    when: "Tue 16:25",
    src: "Board",
    bg: "var(--white)",
    text: "Mohit Semwal marked the issue visible to customer.",
  },
  {
    when: "Tue 16:02",
    src: "Sync",
    bg: "var(--surface-alt)",
    text: "Imported from GitHub issue #318.",
  },
  {
    when: "Tue 15:58",
    src: "Portal",
    bg: "var(--white)",
    text: "Request raised by Rohit Bisht in the customer portal.",
  },
];

export default function IssuePage() {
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
            <Link href="/projects">Projects</Link> / <Link href="/board">Accounts Core</Link> / ACC-142
          </span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Approval window expiry job and reminder email
            <span style={{ color: "var(--accent-text)" }} />
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Assign</Button>
          <Button variant="primary">Move to In Review</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Description</h2>
            <p style={{ margin: "0", maxWidth: "42rem", fontSize: "16px", lineHeight: "24px", color: "var(--text)" }}>
              Access requests from accounts that are not pre-approved should expire after the window set in the security policy. Send the
              approver one reminder at the halfway mark and tell the requester when the request expires.
            </p>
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
                Scheduled job marks requests as expired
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
                Reminder email to approver at 36 hours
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
                Window length configurable per organisation
              </label>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Activity</h2>
            {events.map((ev, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
                  <span style={{ flexShrink: 0, width: "84px", font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                    {ev.when}
                  </span>
                  <span
                    style={{
                      flexShrink: 0,
                      width: "72px",
                      alignSelf: "flex-start",
                      padding: "2px 0",
                      borderRadius: "var(--radius-full)",
                      border: "1px solid var(--edge)",
                      background: ev.bg,
                      font: "500 12px/16px var(--font-sans)",
                      color: "var(--ink)",
                      textAlign: "center",
                    }}
                  >
                    {ev.src}
                  </span>
                  <span style={{ minWidth: "0", font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{ev.text}</span>
                </div>
              </Fragment>
            ))}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
              <input
                type="text"
                aria-label="Add a comment"
                placeholder="Add a comment"
                style={{
                  flex: "1 1 240px",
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
              <Button variant="outline">Comment</Button>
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
            {fields.map((f, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    {f.k}
                  </span>
                  <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)", textAlign: "right" }}>{f.v}</span>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>GitHub</h2>
            <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>pinebrook/accounts-core</span>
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
              <span style={{ color: "var(--text-muted)" }}>Issue</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>#318 open</span>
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
              <span style={{ color: "var(--text-muted)" }}>Pull request</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>None</span>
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
              <span style={{ color: "var(--text-muted)" }}>Branch</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>
                feat/approval-expiry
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
              <span style={{ color: "var(--text-muted)" }}>Last sync</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>2 min ago</span>
            </div>
            <div>
              <Button variant="outline">Open on GitHub</Button>
            </div>
          </section>
          <section
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-alt)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <label htmlFor="vis" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Visible to customer</span>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Doon Valley Retail portal</span>
            </label>
            <input
              id="vis"
              type="checkbox"
              defaultChecked
              style={{ flexShrink: 0, width: "24px", height: "24px", accentColor: "var(--primary)" }}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
