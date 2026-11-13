import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Project board" };

const columns = [
  {
    name: "Backlog",
    cards: [
      {
        key: "ACC-151",
        title: "Export ledger to CSV with GST columns",
        label: "Feature",
        gh: "issue #331",
        who: "RB",
        note: false,
      },
      {
        key: "ACC-149",
        title: "Invite email lands in spam for custom domains",
        label: "Bug",
        gh: "issue #329",
        who: "AK",
        note: "Visible to customer",
      },
      {
        key: "ACC-147",
        title: "Audit log filter by actor",
        label: "Feature",
        gh: "issue #326",
        who: "MS",
        note: false,
      },
    ],
    count: 3,
  },
  {
    name: "In progress",
    cards: [
      {
        key: "ACC-142",
        title: "Approval window expiry job and reminder email",
        label: "Feature",
        gh: "issue #318",
        who: "PN",
        note: "Visible to customer",
      },
      {
        key: "ACC-144",
        title: "Guest role cannot open attachments",
        label: "Bug",
        gh: "issue #321",
        who: "AK",
        note: false,
      },
      {
        key: "ACC-139",
        title: "Role scoping at project level",
        label: "IAM",
        gh: "issue #314",
        who: "MS",
        note: false,
      },
    ],
    count: 3,
  },
  {
    name: "In review",
    cards: [
      {
        key: "ACC-136",
        title: "Google sign-in: domain allow list check",
        label: "Auth",
        gh: "PR #322",
        who: "PN",
        note: "2 reviewers requested",
      },
      {
        key: "ACC-133",
        title: "Webhook retries with backoff",
        label: "Sync",
        gh: "PR #319",
        who: "RB",
        note: "Sync conflict",
      },
    ],
    count: 2,
  },
  {
    name: "Done",
    cards: [
      {
        key: "ACC-128",
        title: "Composio connector: store token per organisation",
        label: "Sync",
        gh: "PR #311 merged",
        who: "RB",
        note: false,
      },
      {
        key: "ACC-125",
        title: "Board column mapping from GitHub states",
        label: "Sync",
        gh: "PR #308 merged",
        who: "MS",
        note: "Visible to customer",
      },
      {
        key: "ACC-121",
        title: "Customer viewer role, read-only board",
        label: "IAM",
        gh: "PR #302 merged",
        who: "PN",
        note: false,
      },
    ],
    count: 3,
  },
];

export default function BoardPage() {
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
            Sprint 14 <span style={{ color: "var(--accent-text)" }}>board.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Link
            href="/connectors/github"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "40px",
              boxSizing: "border-box",
              padding: "0 16px",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-full)",
              background: "var(--surface-raised)",
              textDecoration: "none",
              font: "500 14px/20px var(--font-sans)",
              color: "var(--ink)",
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
              style={{ color: "var(--primary)" }}
            >
              <path d="M3 12a9 9 0 0 1 15-6.7L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-15 6.7L3 16 M3 21v-5h5" />
            </svg>
            GitHub in sync, 2 min ago
          </Link>
          <Button variant="outline">Sync Now</Button>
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
          Assignee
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
          Label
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
          Visible to customer
        </button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <div
          style={{ minWidth: "960px", display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "16px", alignItems: "start" }}
        >
          {columns.map((col, index) => (
            <Fragment key={index}>
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  padding: "16px",
                  borderRadius: "var(--radius-2xl)",
                  background: "var(--surface-alt)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                  <h2
                    style={{
                      margin: "0",
                      font: "600 14px/20px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--ink)",
                    }}
                  >
                    {col.name}
                  </h2>
                  <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{col.count}</span>
                </div>
                {col.cards.map((card, index) => (
                  <Fragment key={index}>
                    <Link
                      href="/issues/acc-142"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        padding: "16px",
                        background: "var(--surface-raised)",
                        border: "1px solid var(--edge)",
                        borderRadius: "var(--radius-xl)",
                        textDecoration: "none",
                        color: "var(--ink)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                        <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>{card.key}</span>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: "var(--radius-full)",
                            border: "1px solid var(--edge)",
                            font: "500 12px/16px var(--font-sans)",
                            color: "var(--text-muted)",
                          }}
                        >
                          {card.label}
                        </span>
                      </div>
                      <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>{card.title}</span>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            font: "500 12px/16px var(--font-mono)",
                            color: "var(--accent-text)",
                          }}
                        >
                          <svg
                            aria-hidden
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M6 3v12 M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9" />
                          </svg>{" "}
                          {card.gh}
                        </span>
                        <span
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "var(--radius-full)",
                            background: "var(--surface-contrast)",
                            color: "var(--white)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            font: "600 11px/14px var(--font-sans)",
                          }}
                        >
                          {card.who}
                        </span>
                      </div>
                      {card.note ? (
                        <>
                          <span
                            style={{
                              paddingTop: "8px",
                              borderTop: "1px solid var(--rule)",
                              font: "400 12px/16px var(--font-sans)",
                              color: "var(--text-muted)",
                            }}
                          >
                            {card.note}
                          </span>
                        </>
                      ) : null}
                    </Link>
                  </Fragment>
                ))}
              </section>
            </Fragment>
          ))}
        </div>
      </div>
    </main>
  );
}
