import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Team calendar" };

const gsync = {
  text: "In sync",
  bg: "var(--white)",
  fg: "var(--link)",
  bd: "var(--edge)",
};

const allweek = ["Sprint 14, ends 21 Nov", "Aditi Kandpal on leave, Wed to Fri", "On-call: Rahul Bhatt", "Release freeze from Fri 17:00"];

const days = [
  {
    name: "Mon 9",
    events: [
      {
        time: "10:00",
        title: "Sprint 14 planning",
        sub: "Accounts Core team",
      },
      {
        time: "15:00",
        title: "Weekly review",
        sub: "Doon Valley Retail",
      },
    ],
    ring: "transparent",
    tag: "",
  },
  {
    name: "Tue 10",
    events: [
      {
        time: "10:00",
        title: "Stand-up",
        sub: "Accounts Core team",
      },
      {
        time: "11:30",
        title: "Design review: approval flow",
        sub: "Priya Negi, Mohit Semwal",
      },
      {
        time: "16:00",
        title: "On-call handover",
        sub: "To Rahul Bhatt",
      },
    ],
    ring: "transparent",
    tag: "",
  },
  {
    name: "Wed 11",
    events: [
      {
        time: "10:00",
        title: "Stand-up",
        sub: "Accounts Core team",
      },
      {
        time: "14:00",
        title: "Project kickoff",
        sub: "Garhwal Logistics",
      },
    ],
    ring: "transparent",
    tag: "",
  },
  {
    name: "Thu 12",
    events: [
      {
        time: "10:00",
        title: "Stand-up",
        sub: "Accounts Core team",
      },
      {
        time: "12:00",
        title: "Busy",
        sub: "Google calendar",
      },
      {
        time: "15:30",
        title: "Incident review: portal latency",
        sub: "Rahul Bhatt, Mohit Semwal",
      },
    ],
    ring: "var(--primary)",
    tag: "Today",
  },
  {
    name: "Fri 13",
    events: [
      {
        time: "10:00",
        title: "Stand-up",
        sub: "Accounts Core team",
      },
      {
        time: "16:00",
        title: "Sprint demo",
        sub: "Doon Valley Retail",
      },
      {
        time: "17:00",
        title: "Release freeze begins",
        sub: "All projects",
      },
    ],
    ring: "transparent",
    tag: "",
  },
];

export default function CalendarPage() {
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
            Team <span style={{ color: "var(--accent-text)" }}>calendar.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Today</Button>
          <Button variant="primary">New Event</Button>
        </div>
      </header>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            type="button"
            aria-label="Previous week"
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
            {"<"}
          </button>
          <span style={{ font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>9 to 13 Nov 2026</span>
          <button
            type="button"
            aria-label="Next week"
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
            {">"}
          </button>
        </div>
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
            Week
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
            Month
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
            Agenda
          </button>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "24px" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {allweek.map((a, index) => (
              <Fragment key={index}>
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
                  {a}
                </span>
              </Fragment>
            ))}
          </div>
          <div style={{ overflowX: "auto" }}>
            <div
              style={{
                minWidth: "900px",
                display: "grid",
                gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                gap: "12px",
                alignItems: "start",
              }}
            >
              {days.map((d, index) => (
                <Fragment key={index}>
                  <section
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      padding: "12px",
                      borderRadius: "var(--radius-2xl)",
                      background: "var(--surface-alt)",
                      border: `1.5px solid ${d.ring}`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "8px", padding: "4px" }}>
                      <h2
                        style={{
                          margin: "0",
                          font: "600 14px/20px var(--font-sans)",
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          color: "var(--ink)",
                        }}
                      >
                        {d.name}
                      </h2>
                      <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{d.tag}</span>
                    </div>
                    {d.events.map((e, index) => (
                      <Fragment key={index}>
                        <article
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "4px",
                            padding: "12px",
                            background: "var(--surface-raised)",
                            border: "1px solid var(--edge)",
                            borderRadius: "var(--radius-xl)",
                          }}
                        >
                          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{e.time}</span>
                          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{e.title}</span>
                          <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{e.sub}</span>
                        </article>
                      </Fragment>
                    ))}
                  </section>
                </Fragment>
              ))}
            </div>
          </div>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Google Calendar</h2>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-full)",
                  border: `1px solid ${gsync.bd}`,
                  background: gsync.bg,
                  font: "600 13px/20px var(--font-sans)",
                  color: gsync.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {gsync.text}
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
              <span style={{ color: "var(--text-muted)" }}>Account</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>
                priya@pinebrook.example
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
              <span style={{ color: "var(--text-muted)" }}>Team events</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Two-way sync</span>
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
              <span style={{ color: "var(--text-muted)" }}>Private events</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Shown as Busy</span>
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
              <span style={{ color: "var(--ink)", textAlign: "right" }}>4 min ago</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="outline">Sync Now</Button>
              <Button variant="ghost">Disconnect</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Calendars</h2>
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
                Team events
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
                Leave and holidays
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
                Sprints and releases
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
                On-call rota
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
                Customer meetings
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
                My Google calendar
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Out this week</h2>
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
                AK
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Aditi Kandpal</span>
                <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Leave, Wed 11 to Fri 13 Nov</span>
              </span>
            </div>
            <div>
              <Button variant="outline">Request Leave</Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
