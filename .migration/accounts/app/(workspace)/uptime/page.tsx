import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "Uptime monitor" };

const inc = {
  text: "Degraded",
  bg: "var(--surface-alt)",
  fg: "var(--ink)",
  bd: "var(--primary)",
};

const monitors = [
  {
    name: "Accounts web app",
    url: "accounts.pinebrook.example",
    kind: "HTTPS",
    state: {
      text: "Up",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "100%",
    ms: "184 ms",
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
    aria: "Accounts web app, 100% uptime over 30 days",
  },
  {
    name: "Accounts API",
    url: "api.pinebrook.example/healthz",
    kind: "HTTPS",
    state: {
      text: "Up",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "99.98%",
    ms: "96 ms",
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
    aria: "Accounts API, 99.98% uptime over 30 days",
  },
  {
    name: "Customer portal",
    url: "portal.pinebrook.example",
    kind: "HTTPS",
    state: {
      text: "Degraded",
      bg: "var(--surface-alt)",
      fg: "var(--ink)",
      bd: "var(--primary)",
    },
    up: "99.71%",
    ms: "1,420 ms",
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
    name: "Google sign-in callback",
    url: "accounts.pinebrook.example/auth/google",
    kind: "Keyword",
    state: {
      text: "Up",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "100%",
    ms: "240 ms",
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
    aria: "Google sign-in callback, 100% uptime over 30 days",
  },
  {
    name: "GitHub sync service",
    url: "Heartbeat every 15 min",
    kind: "Cron",
    state: {
      text: "Up",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "99.93%",
    ms: "n/a",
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
    ],
    aria: "GitHub sync service, 99.93% uptime over 30 days",
  },
  {
    name: "Database",
    url: "db.internal:5432",
    kind: "TCP",
    state: {
      text: "Up",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "100%",
    ms: "4 ms",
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
    aria: "Database, 100% uptime over 30 days",
  },
  {
    name: "TLS certificate",
    url: "Expires in 41 days",
    kind: "TLS",
    state: {
      text: "Up",
      bg: "var(--white)",
      fg: "var(--link)",
      bd: "var(--edge)",
    },
    up: "100%",
    ms: "n/a",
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
    aria: "TLS certificate, 100% uptime over 30 days",
  },
];

const updates = [
  {
    when: "11:20",
    text: "Slow query found on the shared issues list. Fix in review.",
  },
  {
    when: "10:58",
    text: "Investigating. Portal pages load in more than 1 s.",
  },
  {
    when: "10:52",
    text: "Monitor crossed the 1,000 ms threshold for 2 checks.",
  },
];

const rules = [
  {
    when: "Down for 2 checks",
    then: "Page on-call, open an incident",
  },
  {
    when: "Slower than 1,000 ms for 10 min",
    then: "Email the project team",
  },
  {
    when: "Incident resolved",
    then: "Update the status page",
  },
  {
    when: "TLS expires within 14 days",
    then: "Email admins",
  },
];

export default function UptimePage() {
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
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Operations</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Uptime <span style={{ color: "var(--accent-text)" }}>monitor.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Link href="/status" style={{ font: "500 14px/20px var(--font-sans)", padding: "12px 0" }}>
            Public status page
          </Link>
          <Button variant="primary">New Monitor</Button>
        </div>
      </header>
      <section style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
        <a
          href="#monitors"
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
            Monitors up
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>6 of 7</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>1 degraded</span>
        </a>
        <a
          href="#incident"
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
            Open incidents
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>1</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>Since 10:52 today</span>
        </a>
        <a
          href="#monitors"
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
            Uptime, 30 days
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>99.94%</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>All monitors</span>
        </a>
        <a
          href="#monitors"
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
            Median response
          </span>
          <span style={{ font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>212 ms</span>
          <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>Last 24 hours</span>
        </a>
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "24px" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
          <section
            id="monitors"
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Monitors</h2>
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
                  Customer-facing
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
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "820px", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.5fr) 90px 120px minmax(160px, 1.2fr) 80px 80px",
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
                    Monitor
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Check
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
                  >
                    Last 30 days
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Uptime
                  </span>
                  <span
                    style={{
                      font: "500 12px/16px var(--font-sans)",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Response
                  </span>
                </div>
                {monitors.map((m, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1.5fr) 90px 120px minmax(160px, 1.2fr) 80px 80px",
                        gap: "16px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: "1px solid var(--rule)",
                      }}
                    >
                      <div style={{ minWidth: "0" }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{m.name}</span>
                          <span
                            style={{
                              font: "400 13px/20px var(--font-mono)",
                              color: "var(--text-muted)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {m.url}
                          </span>
                        </div>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: "var(--radius-full)",
                            border: "1px solid var(--edge)",
                            font: "400 12px/16px var(--font-mono)",
                            color: "var(--ink)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {m.kind}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "var(--radius-full)",
                            border: `1px solid ${m.state.bd}`,
                            background: m.state.bg,
                            font: "600 13px/20px var(--font-sans)",
                            color: m.state.fg,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {m.state.text}
                        </span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <div role="img" aria-label={m.aria} style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "28px" }}>
                          {m.bars.map((b, index) => (
                            <Fragment key={index}>
                              <span style={{ flex: "1 1 0", minWidth: "2px", height: b.h, borderRadius: "2px", background: b.bg }} />
                            </Fragment>
                          ))}
                        </div>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{m.up}</span>
                      </div>
                      <div style={{ minWidth: "0" }}>
                        <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--ink)" }}>{m.ms}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
        </div>
        <div style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
          <section
            id="incident"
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Customer portal slow</h2>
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
              <span style={{ color: "var(--text-muted)" }}>Started</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Today 10:52</span>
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
              <span style={{ color: "var(--text-muted)" }}>Owner</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Rahul Bhatt, on-call</span>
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
              <span style={{ color: "var(--text-muted)" }}>Linked issue</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>ACC-153</span>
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
              <span style={{ color: "var(--text-muted)" }}>Status page</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Published</span>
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
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Button variant="primary">Post Update</Button>
              <Button variant="outline">Resolve</Button>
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
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Alert rules</h2>
              <Link href="/automations" style={{ font: "500 14px/20px var(--font-sans)" }}>
                Edit
              </Link>
            </div>
            {rules.map((r, index) => (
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
                  <span style={{ flex: "1 1 160px", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{r.when}</span>
                    <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{r.then}</span>
                  </span>
                  <input
                    type="checkbox"
                    defaultChecked
                    aria-label={r.when}
                    style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
                  />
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>On-call this week</h2>
              <Link href="/calendar" style={{ font: "500 14px/20px var(--font-sans)" }}>
                Rota
              </Link>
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
                RB
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Rahul Bhatt</span>
                <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Until Mon 16 Nov, 10:00</span>
              </span>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
