import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Billing" };

const subs = [
  {
    name: "Doon Valley Retail",
    plan: "[PLAN]",
    seats: "10",
    price: "[PRICE]",
    renews: "1 Dec 2026",
    state: {
      text: "Active",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    name: "Garhwal Logistics",
    plan: "[PLAN]",
    seats: "5",
    price: "[PRICE]",
    renews: "15 Dec 2026",
    state: {
      text: "Active",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    name: "Kumaon Agro Foods",
    plan: "[PLAN]",
    seats: "5",
    price: "[PRICE]",
    renews: "Trial to 30 Nov",
    state: {
      text: "Trial",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
  },
  {
    name: "Himalaya Pharma",
    plan: "[PLAN]",
    seats: "5",
    price: "[PRICE]",
    renews: "Lapsed 1 Oct",
    state: {
      text: "Suspended",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
  },
];

const invoices = [
  {
    no: "PB-2026-118",
    name: "Doon Valley Retail",
    date: "1 Nov",
    state: {
      text: "Due",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
  },
  {
    no: "PB-2026-117",
    name: "Garhwal Logistics",
    date: "15 Oct",
    state: {
      text: "Overdue",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
  },
  {
    no: "PB-2026-112",
    name: "Doon Valley Retail",
    date: "1 Oct",
    state: {
      text: "Paid",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    no: "PB-2026-109",
    name: "Garhwal Logistics",
    date: "15 Sep",
    state: {
      text: "Paid",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
  },
  {
    no: "PB-2026-104",
    name: "Himalaya Pharma",
    date: "1 Sep",
    state: {
      text: "Overdue",
      bg: "var(--danger)",
      fg: "var(--white)",
      bd: "var(--danger)",
    },
  },
];

export default function BillingPage() {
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
            Billing
            <span style={{ color: "var(--accent-text)" }}>.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Export</Button>
          <Button variant="primary">New Invoice</Button>
        </div>
      </header>
      <section style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
        <a
          href="#subs"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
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
            Active subscriptions
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>3</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>1 onboarding</span>
        </a>
        <a
          href="#subs"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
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
            Seats sold
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>25</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>16 in use</span>
        </a>
        <a
          href="#invoices"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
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
            Due this month
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>[AMOUNT]</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>2 invoices</span>
        </a>
        <a
          href="#invoices"
          style={{
            flex: "1 1 200px",
            minWidth: "0",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "24px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-2xl)",
            textDecoration: "none",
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
            Overdue
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>[AMOUNT]</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>1 invoice</span>
        </a>
      </section>
      <section
        id="subs"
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
          <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Subscriptions</h2>
          <Button variant="outline">Edit Plans</Button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: "900px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.4fr) 100px 90px 130px 130px 120px 120px",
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
                Per seat, monthly
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Renews
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                State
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
            {subs.map((s, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.4fr) 100px 90px 130px 130px 120px 120px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{s.name}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{s.plan}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{s.seats}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{s.price}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{s.renews}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-full)",
                        border: `1px solid ${s.state.bd}`,
                        background: s.state.bg,
                        font: "600 13px/20px var(--font-sans)",
                        color: s.state.fg,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {s.state.text}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <Button variant="ghost">Manage</Button>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <section
        id="invoices"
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
          <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Invoices</h2>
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
              Due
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
              Overdue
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
              Paid
            </button>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: "900px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "120px minmax(0, 1.4fr) 110px 130px 130px 120px 110px",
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
                Invoice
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
                Issued
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Amount
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                GST
              </span>
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                State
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
            {invoices.map((v, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "120px minmax(0, 1.4fr) 110px 130px 130px 120px 110px",
                    gap: "16px",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{v.no}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{v.name}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{v.date}</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>[AMOUNT]</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>[GST 18%]</span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-full)",
                        border: `1px solid ${v.state.bd}`,
                        background: v.state.bg,
                        font: "600 13px/20px var(--font-sans)",
                        color: v.state.fg,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {v.state.text}
                    </span>
                  </div>
                  <div style={{ minWidth: "0" }}>
                    <Button variant="ghost">Download</Button>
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
