import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Projects" };

const projects = [
  {
    name: "Accounts Core",
    key: "ACC",
    open: 14,
    customer: "Doon Valley Retail",
    lead: "Mohit Semwal",
    repo: "pinebrook/accounts-core",
    sync: {
      text: "In sync",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    sprint: "Sprint 14",
    pct: "62%",
    aria: "62 percent of sprint done",
  },
  {
    name: "Billing Revamp",
    key: "BIL",
    open: 9,
    customer: "Doon Valley Retail",
    lead: "Aditi Kandpal",
    repo: "pinebrook/billing",
    sync: {
      text: "In sync",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    sprint: "Sprint 6",
    pct: "40%",
    aria: "40 percent of sprint done",
  },
  {
    name: "Warehouse Sync",
    key: "WHS",
    open: 21,
    customer: "Garhwal Logistics",
    lead: "Rahul Bhatt",
    repo: "pinebrook/whs-sync",
    sync: {
      text: "1 conflict",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
    sprint: "Sprint 3",
    pct: "25%",
    aria: "25 percent of sprint done",
  },
  {
    name: "Farm Ledger",
    key: "FRM",
    open: 6,
    customer: "Kumaon Agro Foods",
    lead: "Mohit Semwal",
    repo: "pinebrook/farm-ledger",
    sync: {
      text: "Paused",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    sprint: "Sprint 1",
    pct: "10%",
    aria: "10 percent of sprint done",
  },
  {
    name: "Website Refresh",
    key: "WEB",
    open: 4,
    customer: "Internal",
    lead: "Priya Negi",
    repo: "Not linked",
    sync: {
      text: "Off",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    sprint: "No sprint",
    pct: "0%",
    aria: "0 percent of sprint done",
  },
];

export default function ProjectsPage() {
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
            Projects
            <span style={{ color: "var(--accent-text)" }}>.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="primary">New Project</Button>
        </div>
      </header>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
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
            aria-label="Search projects"
            placeholder="Search projects"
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
            Customer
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
            Internal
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
            Archived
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
          <div style={{ minWidth: "980px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1.3fr) 120px 150px",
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
                Customer
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Lead
              </span>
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
                GitHub sync
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Sprint progress
              </span>
            </div>
            {projects.map((p, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1.3fr) 120px 150px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <Link href="/board" style={{ display: "flex", flexDirection: "column", textDecoration: "none" }}>
                      <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{p.name}</span>
                      <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                        {p.key}, {p.open} open
                      </span>
                    </Link>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{p.customer}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{p.lead}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{p.repo}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-full)",
                        border: `1px solid ${p.sync.bd}`,
                        background: p.sync.bg,
                        font: "600 13px/20px var(--font-sans)",
                        color: p.sync.fg,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {p.sync.text}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{p.sprint}</span>
                      <div
                        role="img"
                        aria-label={p.aria}
                        style={{ height: "6px", borderRadius: "var(--radius-full)", background: "var(--rule)", display: "flex" }}
                      >
                        <span style={{ width: p.pct, borderRadius: "var(--radius-full)", background: "var(--primary)" }} />
                      </div>
                    </div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
