import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Issues list" };

const issues = [
  {
    key: "ACC-151",
    title: "Export ledger to CSV with GST columns",
    state: {
      text: "Backlog",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    who: "Rahul Bhatt",
    label: "Feature",
    gh: "#331",
    when: "2 h ago",
    flag: "",
  },
  {
    key: "ACC-149",
    title: "Invite email lands in spam for custom domains",
    state: {
      text: "Backlog",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    who: "Aditi Kandpal",
    label: "Bug",
    gh: "#329",
    when: "Yesterday",
    flag: "Visible to customer",
  },
  {
    key: "ACC-144",
    title: "Guest role cannot open attachments",
    state: {
      text: "In progress",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    who: "Aditi Kandpal",
    label: "Bug",
    gh: "#321",
    when: "1 h ago",
    flag: "",
  },
  {
    key: "ACC-142",
    title: "Approval window expiry job and reminder email",
    state: {
      text: "In progress",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    who: "Priya Negi",
    label: "Feature",
    gh: "#318",
    when: "20 min ago",
    flag: "Visible to customer",
  },
  {
    key: "ACC-139",
    title: "Role scoping at project level",
    state: {
      text: "In progress",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    who: "Mohit Semwal",
    label: "IAM",
    gh: "#314",
    when: "Yesterday",
    flag: "",
  },
  {
    key: "ACC-136",
    title: "Google sign-in: domain allow list check",
    state: {
      text: "In review",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    who: "Priya Negi",
    label: "Auth",
    gh: "PR #322",
    when: "3 h ago",
    flag: "",
  },
  {
    key: "ACC-133",
    title: "Webhook retries with backoff",
    state: {
      text: "In review",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    who: "Rahul Bhatt",
    label: "Sync",
    gh: "PR #319",
    when: "1 h ago",
    flag: "Sync conflict",
  },
  {
    key: "ACC-128",
    title: "Composio connector: store token per organisation",
    state: {
      text: "Done",
      bg: "var(--primary)",
      fg: "var(--white)",
      bd: "var(--primary)",
    },
    who: "Rahul Bhatt",
    label: "Sync",
    gh: "PR #311",
    when: "Mon",
    flag: "",
  },
  {
    key: "ACC-125",
    title: "Board column mapping from GitHub states",
    state: {
      text: "Done",
      bg: "var(--primary)",
      fg: "var(--white)",
      bd: "var(--primary)",
    },
    who: "Mohit Semwal",
    label: "Sync",
    gh: "PR #308",
    when: "6 Nov",
    flag: "Visible to customer",
  },
];

export default function IssuesPage() {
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
            <Link href="/projects">Projects</Link> / Accounts Core
          </span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Issues
            <span style={{ color: "var(--accent-text)" }}>.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Export</Button>
          <Button variant="primary">New Issue</Button>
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
            aria-label="Search by key, title or #PR"
            placeholder="Search by key, title or #PR"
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
            Assigned to me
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
            Open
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
            Visible to customer
          </button>
        </div>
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
                gridTemplateColumns: "84px minmax(0, 1fr) 120px 150px 80px 130px 110px",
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
                Status
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Assignee
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Label
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                GitHub
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Updated
              </span>
            </div>
            {issues.map((i, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "84px minmax(0, 1fr) 120px 150px 80px 130px 110px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{i.key}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <Link href="/issues/acc-142" style={{ display: "flex", flexDirection: "column", textDecoration: "none" }}>
                      <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{i.title}</span>
                      <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{i.flag}</span>
                    </Link>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-full)",
                        border: `1px solid ${i.state.bd}`,
                        background: i.state.bg,
                        font: "600 13px/20px var(--font-sans)",
                        color: i.state.fg,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {i.state.text}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{i.who}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{i.label}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{i.gh}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{i.when}</span>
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
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>Showing 9 of 46</span>
          <div style={{ display: "flex", gap: "8px" }}>
            <Button variant="outline">Previous</Button>
            <Button variant="outline">Next</Button>
          </div>
        </div>
      </section>
    </main>
  );
}
