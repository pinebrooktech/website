import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Public status page" };

const inc = {
  text: "Degraded",
  bg: "var(--surface-alt)",
  fg: "var(--ink)",
  bd: "var(--primary)",
};

const updates = [
  {
    when: "11:20",
    text: "We found the cause and a fix is being reviewed. Your data is safe.",
  },
  {
    when: "10:58",
    text: "Portal pages are taking longer than usual to load. We are investigating.",
  },
];

const services = [
  {
    name: "Sign-in",
    state: {
      text: "Operational",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "100%",
    bars: [
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
    ],
    aria: "Sign-in, 100% uptime over 30 days",
  },
  {
    name: "Customer portal",
    state: {
      text: "Degraded",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    up: "99.71%",
    bars: [
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "35%",
        bg: "var(--danger)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "65%",
        bg: "var(--text-muted)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "65%",
        bg: "var(--text-muted)",
      },
    ],
    aria: "Customer portal, 99.71% uptime over 30 days",
  },
  {
    name: "Accounts app",
    state: {
      text: "Operational",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "100%",
    bars: [
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
    ],
    aria: "Accounts app, 100% uptime over 30 days",
  },
  {
    name: "Email notifications",
    state: {
      text: "Operational",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "99.98%",
    bars: [
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "65%",
        bg: "var(--text-muted)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
      {
        h: "100%",
        bg: "var(--primary)",
      },
    ],
    aria: "Email notifications, 99.98% uptime over 30 days",
  },
];

const past = [
  {
    title: "Customer portal unavailable",
    sub: "Resolved in 38 min. Database failover.",
    when: "17 Oct",
  },
  {
    title: "Delayed email notifications",
    sub: "Resolved in 2 h 10 min.",
    when: "1 Nov",
  },
];

export default function StatusPage() {
  return (
    <div style={{ minHeight: "100dvh", fontFamily: "var(--font-sans)", display: "flex", flexDirection: "column" }}>
      <div data-theme="dark" style={{ background: "var(--surface)", color: "var(--text)" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            padding: "20px 5%",
            borderBottom: "1px solid var(--rule)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <img src="/logo.png" alt="PineBrook" style={{ width: "40px", height: "40px" }} />
            <span style={{ font: "700 18px/24px var(--font-display)", color: "var(--ink)" }}>PineBrook Status</span>
          </div>
          <Button variant="outline">Subscribe to Updates</Button>
        </header>
        <section style={{ maxWidth: "60rem", margin: "0 auto", padding: "48px 5%", display: "flex", flexDirection: "column", gap: "12px" }}>
          <h1 style={{ margin: "0", font: "600 48px/60px var(--font-display)", color: "var(--ink)" }}>
            One service is <span style={{ color: "var(--accent-text)" }}>degraded.</span>
          </h1>
          <p style={{ margin: "0", fontSize: "18px", lineHeight: "28px", color: "var(--text-muted)" }}>
            Updated Thu 12 Nov 2026, 11:20 IST
          </p>
        </section>
      </div>
      <main data-theme="light" style={{ flexGrow: 1, background: "var(--surface)", color: "var(--text)", padding: "48px 5% 64px" }}>
        <div style={{ maxWidth: "60rem", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>
                Customer portal is loading slowly
              </h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${inc.bd}`,
                  background: inc.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: inc.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {inc.text}
              </span>
            </div>
            {updates.map((u, index) => (
              <Fragment key={index}>
                <div style={{ display: "flex", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--rule)" }}>
                  <span style={{ flexShrink: 0, width: "44px", font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                    {u.when}
                  </span>
                  <span style={{ minWidth: "0", font: "400 14px/20px var(--font-sans)", color: "var(--text)" }}>{u.text}</span>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Services</h2>
            {services.map((s, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.4fr) 70px 120px",
                    gap: "16px",
                    alignItems: "center",
                    paddingTop: "12px",
                    borderTop: "1px solid var(--rule)",
                  }}
                >
                  <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{s.name}</span>
                  <div role="img" aria-label={s.aria} style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "28px" }}>
                    {s.bars.map((b, index) => (
                      <Fragment key={index}>
                        <span style={{ flex: "1 1 0", minWidth: "2px", height: b.h, borderRadius: "2px", background: b.bg }} />
                      </Fragment>
                    ))}
                  </div>
                  <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{s.up}</span>
                  <span style={{ textAlign: "right" }}>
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
                  </span>
                </div>
              </Fragment>
            ))}
            <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Last 30 days</span>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Past incidents</h2>
            {past.map((p, index) => (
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
                  <span style={{ flex: "1 1 280px", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{p.title}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{p.sub}</span>
                  </span>
                  <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{p.when}</span>
                </div>
              </Fragment>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
