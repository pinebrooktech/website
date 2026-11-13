import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Customer organisations" };

const orgs = [
  {
    name: "Doon Valley Retail",
    domain: "doonretail.example",
    plan: "[PLAN]",
    seats: "8 of 10",
    pct: "80%",
    aria: "8 of 10 seats used",
    projects: 2,
    admin: "Rohit Bisht",
    portal: {
      text: "Live",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    requests: "2 waiting",
  },
  {
    name: "Garhwal Logistics",
    domain: "garhwallogistics.example",
    plan: "[PLAN]",
    seats: "4 of 5",
    pct: "80%",
    aria: "4 of 5 seats used",
    projects: 1,
    admin: "Meera Chauhan",
    portal: {
      text: "Live",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    requests: "None",
  },
  {
    name: "Kumaon Agro Foods",
    domain: "kumaonagro.example",
    plan: "[PLAN]",
    seats: "1 of 5",
    pct: "20%",
    aria: "1 of 5 seats used",
    projects: 1,
    admin: "Invite sent",
    portal: {
      text: "Onboarding",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    requests: "None",
  },
  {
    name: "Himalaya Pharma",
    domain: "himalayapharma.example",
    plan: "[PLAN]",
    seats: "3 of 5",
    pct: "60%",
    aria: "3 of 5 seats used",
    projects: 0,
    admin: "Vikram Rana",
    portal: {
      text: "Suspended",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    requests: "None",
  },
];

const people = [
  {
    av: "RB",
    name: "Rohit Bisht",
    role: "Organisation admin",
  },
  {
    av: "SN",
    name: "Sunita Nautiyal",
    role: "Customer viewer",
  },
  {
    av: "DT",
    name: "Deepak Tamta",
    role: "Customer viewer",
  },
];

export default function CustomersPage() {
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
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Customers</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Customer <span style={{ color: "var(--accent-text)" }}>organisations.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Link
            href="/customers/new"
            style={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: "40px",
              padding: "0 24px",
              borderRadius: "var(--radius-lg)",
              background: "var(--primary)",
              boxShadow: "var(--shadow-glow)",
              textDecoration: "none",
              font: "500 14px/20px var(--font-sans)",
              color: "var(--white)",
            }}
          >
            Add Organisation
          </Link>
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
            aria-label="Search organisations"
            placeholder="Search organisations"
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
            Live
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
            Onboarding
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
            Suspended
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
                gridTemplateColumns: "minmax(0, 1.4fr) 90px 110px 90px minmax(0, 1fr) 120px 110px",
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
                Plan
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Seats
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Projects
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Customer admin
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Portal
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Requests
              </span>
            </div>
            {orgs.map((o, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.4fr) 90px 110px 90px minmax(0, 1fr) 120px 110px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{o.name}</span>
                      <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{o.domain}</span>
                    </div>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{o.plan}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{o.seats}</span>
                      <div
                        role="img"
                        aria-label={o.aria}
                        style={{ height: "6px", borderRadius: "var(--radius-full)", background: "var(--rule)", display: "flex" }}
                      >
                        <span style={{ width: o.pct, borderRadius: "var(--radius-full)", background: "var(--primary)" }} />
                      </div>
                    </div>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{o.projects}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{o.admin}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-full)",
                        border: `1px solid ${o.portal.bd}`,
                        background: o.portal.bg,
                        font: "600 13px/20px var(--font-sans)",
                        color: o.portal.fg,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {o.portal.text}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <Link href="/members" style={{ font: "500 14px/20px var(--font-sans)" }}>
                      {o.requests}
                    </Link>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "24px" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Doon Valley Retail</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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
                  <span style={{ color: "var(--text-muted)" }}>Customer since</span>
                  <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>14 Jul 2026</span>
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
                  <span style={{ color: "var(--text-muted)" }}>Account lead</span>
                  <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>Mohit Semwal</span>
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
                  <span style={{ color: "var(--text-muted)" }}>Projects</span>
                  <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>
                    Accounts Core, Billing Revamp
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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
                  <span style={{ color: "var(--text-muted)" }}>Portal address</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "13px",
                      color: "var(--ink)",
                      textAlign: "right",
                      minWidth: 0,
                      overflowWrap: "anywhere",
                    }}
                  >
                    doonretail.portal.pinebrook.example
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
                  <span style={{ color: "var(--text-muted)" }}>Pre-approved domain</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "13px",
                      color: "var(--ink)",
                      textAlign: "right",
                      minWidth: 0,
                      overflowWrap: "anywhere",
                    }}
                  >
                    doonretail.example/it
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
                  <span style={{ color: "var(--text-muted)" }}>Approval window</span>
                  <span style={{ color: "var(--ink)", textAlign: "right", minWidth: 0, overflowWrap: "anywhere" }}>72 hours</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="outline">Open Portal</Button>
              <Button variant="outline">Edit Organisation</Button>
              <Button variant="ghost">Suspend</Button>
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>People</h2>
              <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>8 of 10 seats</span>
            </div>
            {people.map((p, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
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
                  <span style={{ flexGrow: 1, minWidth: "0", display: "flex", flexDirection: "column" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{p.name}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{p.role}</span>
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
