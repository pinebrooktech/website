import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Members and access requests" };

const requests = [
  {
    name: "Ananya Rawat",
    email: "ananya@doonretail.example",
    match: "Doon Valley Retail",
    role: "Customer viewer",
    left: "51 h",
    tone: "var(--ink)",
  },
  {
    name: "Karan Joshi",
    email: "karan.j@doonretail.example",
    match: "Doon Valley Retail",
    role: "Customer viewer",
    left: "9 h",
    tone: "var(--danger)",
  },
  {
    name: "Sara Thomas",
    email: "sara@auditpartners.example",
    match: "No organisation",
    role: "Guest, Accounts Core",
    left: "66 h",
    tone: "var(--ink)",
  },
];

const people = [
  {
    av: "PN",
    name: "Priya Negi",
    email: "priya@pinebrook.example",
    type: "Internal",
    role: "Admin",
    scope: "Organisation",
    cal: {
      text: "Synced",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "Now",
  },
  {
    av: "MS",
    name: "Mohit Semwal",
    email: "mohit@pinebrook.example",
    type: "Internal",
    role: "Project lead",
    scope: "Accounts Core, Farm Ledger",
    cal: {
      text: "Synced",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "12 min ago",
  },
  {
    av: "AK",
    name: "Aditi Kandpal",
    email: "aditi@pinebrook.example",
    type: "Internal",
    role: "Member",
    scope: "Accounts Core, Billing Revamp",
    cal: {
      text: "Synced",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    last: "Tue",
  },
  {
    av: "RB",
    name: "Rahul Bhatt",
    email: "rahul@pinebrook.example",
    type: "Internal",
    role: "Member",
    scope: "Accounts Core, Warehouse Sync",
    cal: {
      text: "Not connected",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    last: "1 h ago",
  },
  {
    av: "RB",
    name: "Rohit Bisht",
    email: "rohit@doonretail.example",
    type: "Customer",
    role: "Organisation admin",
    scope: "Doon Valley Retail portal",
    cal: {
      text: "Not used",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    last: "Yesterday",
  },
  {
    av: "MC",
    name: "Meera Chauhan",
    email: "meera@garhwallogistics.example",
    type: "Customer",
    role: "Organisation admin",
    scope: "Garhwal Logistics portal",
    cal: {
      text: "Not used",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    last: "Mon",
  },
  {
    av: "NP",
    name: "Neha Pant",
    email: "neha@gstadvisors.example",
    type: "Guest",
    role: "Guest",
    scope: "Accounts Core, to 30 Nov",
    cal: {
      text: "Not used",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    last: "3 Nov",
  },
];

export default function MembersPage() {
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
            Members
            <span style={{ color: "var(--accent-text)" }}>.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Invite Guest</Button>
          <Button variant="primary">Add Member</Button>
        </div>
      </header>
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
          <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Access requests</h2>
          <Link href="/security" style={{ font: "500 14px/20px var(--font-sans)" }}>
            Sign-up policy
          </Link>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: "900px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1.1fr) 210px 90px 230px",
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
                Person
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Organisation
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Role on approval
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Expires
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              />
            </div>
            {requests.map((r, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1.1fr) 210px 90px 230px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{r.name}</span>
                      <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{r.email}</span>
                    </div>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{r.match}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <select
                      aria-label="Role on approval"
                      style={{
                        minHeight: "44px",
                        boxSizing: "border-box",
                        padding: "0 12px",
                        background: "var(--surface)",
                        border: "1px solid var(--edge)",
                        borderRadius: "var(--radius-xl)",
                        font: "400 14px/20px var(--font-sans)",
                        color: "var(--ink)",
                        width: "100%",
                      }}
                    >
                      <option>{r.role}</option>
                    </select>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: r.tone, whiteSpace: "nowrap" }}>{r.left}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                      <Button variant="outline">Decline</Button>
                      <Button variant="primary">Approve</Button>
                    </div>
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
          <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>People</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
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
                aria-label="Search people"
                placeholder="Search people"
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
                Internal team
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
                Guests
              </button>
            </div>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: "900px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.3fr) 120px 150px minmax(0, 1.1fr) 120px 110px",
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
                Person
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Account
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Role
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Scope
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Google Calendar
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Last active
              </span>
            </div>
            {people.map((p, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.3fr) 120px 150px minmax(0, 1.1fr) 120px 110px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span
                        style={{
                          flexShrink: 0,
                          width: "32px",
                          height: "32px",
                          borderRadius: "var(--radius-full)",
                          background: "var(--surface-contrast)",
                          color: "var(--white)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          font: "600 12px/16px var(--font-sans)",
                        }}
                      >
                        {p.av}
                      </span>
                      <div style={{ display: "flex", flexDirection: "column", minWidth: "0" }}>
                        <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{p.name}</span>
                        <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{p.email}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{p.type}</span>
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
                      {p.role}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{p.scope}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-full)",
                        border: `1px solid ${p.cal.bd}`,
                        background: p.cal.bg,
                        font: "600 13px/20px var(--font-sans)",
                        color: p.cal.fg,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {p.cal.text}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{p.last}</span>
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
