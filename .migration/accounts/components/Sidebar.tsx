"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type Item = { href: string; label: string; icon: string; badge?: string; staffOnly?: boolean };

const GROUPS: { label: string; items: Item[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: "/home", label: "Home", icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
      { href: "/workflow", label: "Workflow", icon: "M4 4h4v16H4z M10 4h4v10h-4z M16 4h4v13h-4z", staffOnly: true },
      { href: "/projects", label: "Projects", icon: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
      { href: "/board", label: "Board", icon: "M4 4h6v16H4z M14 4h6v10h-6z" },
      { href: "/issues", label: "Issues", icon: "M4 6h16 M4 12h16 M4 18h10" },
      {
        href: "/calendar",
        label: "Calendar",
        icon: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M16 3v4 M8 3v4 M3 10h18",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/uptime", label: "Uptime", icon: "M22 12h-4l-3 9L9 3l-3 9H2" },
      { href: "/connectors", label: "Connectors", icon: "M12 22v-5 M9 8V2 M15 8V2 M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z" },
      { href: "/mcp", label: "MCP servers", icon: "M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01" },
      { href: "/automations", label: "Automations", icon: "M13 2 3 14h9l-1 8 10-12h-9z" },
    ],
  },
  {
    label: "Customers",
    items: [
      {
        href: "/customers",
        label: "Organisations",
        icon: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16 M16 9h2a2 2 0 0 1 2 2v10 M2 21h20 M8 7h4 M8 11h4 M8 15h4",
      },
      { href: "/portal", label: "Portal preview", icon: "M4 4h16v12H4z M8 20h8 M12 16v4" },
      { href: "/billing", label: "Billing", icon: "M3 6h18v12H3z M3 10h18" },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        href: "/members",
        label: "Members",
        icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
        badge: "3",
      },
      { href: "/roles", label: "Roles and access", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
      { href: "/security", label: "Security policy", icon: "M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4" },
      { href: "/audit", label: "Audit log", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8" },
      { href: "/settings", label: "Settings", icon: "M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6" },
    ],
  },
];

const label = {
  font: "600 12px/16px var(--font-sans)",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "var(--text-muted)",
} as const;

function Icon({ d, size }: { d: string; size: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export function Sidebar({ name, email, initials, staff }: { name: string; email: string; initials: string; staff: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Workspace" className="shell__nav">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Link href="/home" style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 8px", textDecoration: "none" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="PineBrook" width={36} height={36} />
          <span style={{ font: "700 16px/20px var(--font-display)", color: "var(--ink)" }}>PineBrook Accounts</span>
        </Link>
        <button type="button" className="shell__toggle" aria-expanded={open} aria-controls="shell-menu" onClick={() => setOpen(!open)}>
          Menu
          <Icon d={open ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6"} size={16} />
        </button>
      </div>

      <div
        id="shell-menu"
        className="shell__body"
        data-open={open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        <button
          type="button"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            minHeight: 52,
            padding: "8px 12px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-xl)",
            color: "var(--ink)",
            fontFamily: "var(--font-sans)",
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ ...label, font: "500 11px/14px var(--font-sans)" }}>Organisation</span>
            <span style={{ font: "600 14px/20px var(--font-sans)" }}>PineBrook Technologies</span>
          </span>
          <Icon d="m6 9 6 6 6-6" size={16} />
        </button>

        {GROUPS.map((group) => (
          <div key={group.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ ...label, padding: "0 12px" }}>{group.label}</span>
            {group.items
              .filter((item) => staff || !item.staffOnly)
              .map((item) => (
                <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} className="shell__link">
                  <Icon d={item.icon} size={18} />
                  <span style={{ flexGrow: 1 }}>{item.label}</span>
                  {item.badge ? (
                    <span
                      style={{
                        minWidth: 22,
                        padding: "2px 6px",
                        borderRadius: "var(--radius-full)",
                        background: "var(--white)",
                        color: "var(--lt-ink)",
                        font: "600 12px/16px var(--font-mono)",
                        textAlign: "center",
                      }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              ))}
          </div>
        ))}

        <Link
          href="/account"
          style={{
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            gap: 12,
            minHeight: 44,
            padding: 12,
            borderTop: "1px solid var(--rule)",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: "var(--radius-full)",
              background: "var(--surface-contrast)",
              color: "var(--white)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              font: "600 12px/16px var(--font-sans)",
            }}
          >
            {initials}
          </span>
          <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{name}</span>
            <span
              style={{
                font: "400 12px/16px var(--font-sans)",
                color: "var(--text-muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {email}
            </span>
          </span>
        </Link>
      </div>
    </nav>
  );
}
