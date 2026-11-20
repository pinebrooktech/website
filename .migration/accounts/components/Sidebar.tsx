"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { leave, switchRole } from "@/app/(workspace)/account/actions";
import { ROLES, ROLE_NAME, can, type ModuleState, type Permission, type Role } from "@/lib/access";

type Item = { href: string; label: string; icon: string; permission?: Permission; superadmin?: boolean };

const GROUPS: { label: string; items: Item[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: "/home", label: "Home", icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
      { href: "/workflow", label: "Workflow", icon: "M4 4h4v16H4z M10 4h4v10h-4z M16 4h4v13h-4z", permission: "workflow" },
      { href: "/uptime", label: "Uptime", icon: "M22 12h-4l-3 9L9 3l-3 9H2", permission: "uptime" },
      {
        href: "/organisations",
        label: "Organisations",
        icon: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16 M16 9h2a2 2 0 0 1 2 2v10 M2 21h20 M8 7h4 M8 11h4 M8 15h4",
        permission: "organisations.view",
      },
      {
        href: "/queries",
        label: "Queries",
        icon: "M22 12h-6l-2 3h-4l-2-3H2 M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z",
        permission: "queries",
      },
      {
        href: "/data",
        label: "Data view",
        icon: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
        permission: "data",
      },
      {
        href: "/readiness",
        label: "Readiness",
        icon: "M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
        permission: "readiness",
      },
      {
        href: "/dpdpa",
        label: "DPDPA scanner",
        icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
        permission: "dpdpa.scan",
      },
      { href: "/services", label: "Services", icon: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z", permission: "services" },
      { href: "/status", label: "Service status", icon: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2", permission: "status" },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        href: "/members",
        label: "People and access",
        icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
        permission: "members",
      },
      {
        href: "/audit",
        label: "Audit log",
        icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
        permission: "audit",
      },
      {
        href: "/settings",
        label: "Settings",
        icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
        permission: "settings",
        superadmin: true,
      },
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

export function Sidebar({
  name,
  email,
  initials,
  role,
  organisation,
  canSwitchRole = false,
  modules,
  superadmin = false,
}: {
  name: string;
  email: string;
  initials: string;
  role: Role;
  organisation: string | null;
  /** Shows the role switch. Only for people in ROLE_SWITCH_EMAILS. */
  canSwitchRole?: boolean;
  /** Module settings: items for modules that are off for this role are left out. */
  modules: ModuleState;
  /** Shows Settings, for the superadmin while they are an admin. */
  superadmin?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // On wide screens the sidebar can shrink to an icon rail; hovering or focusing it reveals the whole menu.
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("sidebar") === "collapsed");
    } catch {}
  }, []);
  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem("sidebar", next ? "collapsed" : "open");
    } catch {}
  };
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Workspace" className="shell__nav" data-collapsed={collapsed}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Link href="/home" style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 8px", textDecoration: "none" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="PineBrook" width={36} height={36} />
          <span className="shell__hide" style={{ font: "700 16px/20px var(--font-display)", color: "var(--ink)", whiteSpace: "nowrap" }}>
            PineBrook Accounts
          </span>
        </Link>
        <button
          type="button"
          className="shell__collapse shell__hide"
          aria-pressed={collapsed}
          aria-label={collapsed ? "Keep sidebar open" : "Collapse sidebar"}
          title={collapsed ? "Keep sidebar open" : "Collapse sidebar"}
          onClick={toggleCollapsed}
        >
          <Icon d={collapsed ? "m13 17 5-5-5-5 M6 17l5-5-5-5" : "m11 17-5-5 5-5 M18 17l-5-5 5-5"} size={16} />
        </button>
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
        <div
          className="shell__hide"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            padding: "8px 12px",
            background: "var(--surface-raised)",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-xl)",
          }}
        >
          <span style={{ ...label, font: "500 11px/14px var(--font-sans)" }}>{ROLE_NAME[role]}</span>
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{organisation ?? "PineBrook Technologies"}</span>
        </div>

        {canSwitchRole ? (
          <form action={switchRole} role="group" aria-label="Switch role" className="shell__roles shell__hide">
            {ROLES.map((option) => (
              <button key={option} type="submit" name="role" value={option} aria-pressed={option === role} className="shell__role">
                {ROLE_NAME[option]}
              </button>
            ))}
          </form>
        ) : null}

        {GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => (!item.permission || can(role, item.permission, modules)) && (!item.superadmin || superadmin)) }))
          .filter((group) => group.items.length)
          .map((group) => (
          <div key={group.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="shell__hide" style={{ ...label, padding: "0 12px" }}>{group.label}</span>
            {group.items
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="shell__link"
                  title={collapsed ? item.label : undefined}
                >
                  <Icon d={item.icon} size={18} />
                  <span className="shell__hide" style={{ flexGrow: 1 }}>{item.label}</span>
                </Link>
              ))}
          </div>
        ))}

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 4, borderTop: "1px solid var(--rule)" }}>
        <Link
          href="/account"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            minHeight: 44,
            padding: "12px 12px 0",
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
          <span className="shell__hide" style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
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
        <form action={leave}>
          <button type="submit" className="shell__link shell__signout">
            <Icon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9" size={18} />
            <span className="shell__hide">Sign Out</span>
          </button>
        </form>
        </div>
      </div>
    </nav>
  );
}
