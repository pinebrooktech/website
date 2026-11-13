import { Fragment } from "react";
import Link from "next/link";
import { Stat } from "@/components/Stat";
import { Button } from "@/components/Button";

export const metadata = { title: "Customer portal" };

const items = [
  {
    key: "ACC-142",
    title: "Access requests expire and remind your approver",
    note: "Updated today",
    state: {
      text: "In progress",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    pct: "60%",
    aria: "60 percent complete",
  },
  {
    key: "ACC-149",
    title: "Invite emails reach inboxes on custom domains",
    note: "Raised by Rohit Bisht",
    state: {
      text: "Planned",
      bg: "transparent",
      fg: "var(--text-muted)",
      bd: "var(--edge)",
    },
    pct: "10%",
    aria: "10 percent complete",
  },
  {
    key: "ACC-125",
    title: "Board columns follow engineering status",
    note: "Delivered 6 Nov",
    state: {
      text: "Done",
      bg: "var(--primary)",
      fg: "var(--white)",
      bd: "var(--primary)",
    },
    pct: "100%",
    aria: "100 percent complete",
  },
];

export default function PortalPage() {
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
            <span style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ font: "700 18px/24px var(--font-display)", color: "var(--ink)" }}>Doon Valley Retail</span>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
                Project portal by PineBrook Technologies
              </span>
            </span>
          </div>
          <nav
            aria-label="Portal"
            style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "24px", font: "500 14px/20px var(--font-sans)" }}
          >
            <a href="#work" style={{ color: "var(--white)", padding: "12px 0" }}>
              Work
            </a>
            <a href="#requests" style={{ color: "var(--brand-accent)", padding: "12px 0" }}>
              Requests
            </a>
            <Link href="/status" style={{ color: "var(--brand-accent)", padding: "12px 0" }}>
              Service status
            </Link>
            <span style={{ color: "var(--ink)" }}>Ananya Rawat</span>
          </nav>
        </header>
        <section
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "32px 64px",
            padding: "48px 5%",
          }}
        >
          <div style={{ flex: "1 1 420px", minWidth: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
            <span
              style={{
                font: "600 14px/20px var(--font-sans)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: "var(--accent-text)",
              }}
            >
              Accounts Core
            </span>
            <h1 style={{ margin: "0", font: "600 48px/60px var(--font-display)", color: "var(--ink)" }}>
              Sprint 14 is <span style={{ color: "var(--accent-text)" }}>on track.</span>
            </h1>
          </div>
          <div style={{ flex: "1 1 360px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "24px" }}>
            <Stat value="3" label="Shared with you" />
            <Stat value="1" label="In progress" />
            <Stat value="21 Nov" label="Sprint ends" />
          </div>
        </section>
      </div>
      <main
        data-theme="light"
        style={{
          flexGrow: 1,
          boxSizing: "border-box",
          padding: "48px 5% 64px",
          background: "var(--surface)",
          color: "var(--text)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          gap: "32px",
        }}
      >
        <section id="work" style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>Work shared with you.</h2>
          {items.map((it, index) => (
            <Fragment key={index}>
              <article
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "12px 24px",
                  padding: "24px",
                  background: "var(--surface-raised)",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-2xl)",
                }}
              >
                <div style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>{it.key}</span>
                  <span style={{ font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>{it.title}</span>
                  <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>{it.note}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px", width: "180px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "4px 12px",
                      borderRadius: "var(--radius-full)",
                      border: `1px solid ${it.state.bd}`,
                      background: it.state.bg,
                      font: "600 13px/20px var(--font-sans)",
                      color: it.state.fg,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {it.state.text}
                  </span>
                  <div
                    role="img"
                    aria-label={it.aria}
                    style={{ height: "6px", borderRadius: "var(--radius-full)", background: "var(--rule)", display: "flex" }}
                  >
                    <span style={{ width: it.pct, borderRadius: "var(--radius-full)", background: "var(--primary)" }} />
                  </div>
                </div>
              </article>
            </Fragment>
          ))}
        </section>
        <aside id="requests" style={{ flex: "1 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Raise a request.</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="req-title" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                What do you need?
              </label>
              <input
                id="req-title"
                type="text"
                defaultValue=""
                placeholder="Short summary"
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
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="req-body" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Details
              </label>
              <textarea
                id="req-body"
                rows={4}
                placeholder="What happened, and what you expected"
                style={{
                  boxSizing: "border-box",
                  padding: "12px",
                  background: "var(--surface)",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-xl)",
                  font: "400 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                  resize: "vertical",
                }}
                defaultValue={""}
              />
            </div>
            <Button variant="primary" iconRight>
              Send to PineBrook
            </Button>
          </section>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              padding: "24px",
              borderRadius: "var(--radius-2xl)",
              background: "var(--surface-alt)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Your PineBrook team</h2>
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
                MS
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Mohit Semwal</span>
                <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Project lead</span>
              </span>
            </div>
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
                PN
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Priya Negi</span>
                <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Account admin</span>
              </span>
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
}
