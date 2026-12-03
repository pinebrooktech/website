"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { leave, switchRole } from "@/app/(app)/id/(workspace)/account/actions";
import { SWITCH_ROLES, ROLE_NAME, can, type ModuleState, type Permission, type Role } from "@/lib/access";
import { appPath } from "@/lib/paths";

type Item = { href: string; label: string; icon: string; permission?: Permission };

const GROUPS: { label: string; items: Item[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: appPath("/home"), label: "Home", icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
      { href: appPath("/workflow"), label: "Workflow", icon: "M4 4h4v16H4z M10 4h4v10h-4z M16 4h4v13h-4z", permission: "workflow" },
      { href: appPath("/uptime"), label: "Uptime", icon: "M22 12h-4l-3 9L9 3l-3 9H2", permission: "uptime" },
      {
        href: appPath("/organisations"),
        label: "Organisations",
        icon: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16 M16 9h2a2 2 0 0 1 2 2v10 M2 21h20 M8 7h4 M8 11h4 M8 15h4",
        permission: "organisations.view",
      },
      {
        href: appPath("/queries"),
        label: "Queries",
        icon: "M22 12h-6l-2 3h-4l-2-3H2 M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z",
        permission: "queries",
      },
      {
        href: appPath("/data"),
        label: "Data view",
        icon: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
        permission: "data",
      },
      {
        href: appPath("/readiness"),
        label: "Readiness check",
        icon: "M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
        permission: "readiness",
      },
      {
        href: appPath("/dpdpa"),
        label: "Website scan",
        icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
        permission: "dpdpa.scan",
      },
      { href: appPath("/services"), label: "Services", icon: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z", permission: "services" },
      { href: appPath("/status"), label: "Service status", icon: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2", permission: "status" },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        href: appPath("/members"),
        label: "People and access",
        icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
        permission: "members",
      },
      {
        href: appPath("/audit"),
        label: "Audit log",
        icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
        permission: "audit",
      },
      {
        href: appPath("/settings"),
        label: "Settings",
        icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
        permission: "settings",
      },
    ],
  },
];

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
}: {
  name: string;
  email: string;
  initials: string;
  role: Role;
  organisation: string | null;
  /** Shows the role switch. Only for people in ROLE_SWITCH_EMAILS, and never for a super. */
  canSwitchRole?: boolean;
  /** Module settings: items for modules that are off for this role are left out. */
  modules: ModuleState;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // On wide screens the sidebar can shrink to an icon rail. The rail itself is drawn from html[data-sidebar], which lib/boot.ts sets before
  // the first paint, so a saved choice never flashes the wide sidebar; this state only mirrors it for the toggle's icon and label.
  const [collapsed, setCollapsed] = useState(false);
  // While the rail is open over the page (the pointer rests on it, or keyboard focus is inside it).
  const [peek, setPeek] = useState(false);
  // After the toggle is used the pointer is still over the sidebar: hold the rail shut until the pointer has left, or it would reopen at once.
  const held = useRef(false);
  useEffect(() => {
    setCollapsed(document.documentElement.dataset.sidebar === "collapsed");
  }, []);
  const toggleCollapsed = (event: MouseEvent<HTMLButtonElement>) => {
    const next = !collapsed;
    setCollapsed(next);
    setPeek(false);
    // Only a click with the pointer over the sidebar needs holding; a keyboard toggle leaves the pointer free to open the rail later.
    held.current = event.currentTarget.matches(":hover");
    document.documentElement.dataset.sidebar = next ? "collapsed" : "open";
    try {
      localStorage.setItem("sidebar", next ? "collapsed" : "open");
    } catch {}
  };
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="Workspace"
      className="shell__nav"
      data-collapsed={collapsed}
      data-peek={peek}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && !held.current) setPeek(true);
      }}
      onPointerLeave={() => {
        held.current = false;
        setPeek(false);
      }}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setPeek(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPeek(false);
      }}
    >
      <div className="shell__head">
        <Link href={appPath("/home")} className="shell__brand">
          <img src="/app-logo.webp" alt="PineBrook" width={36} height={36} />
          <span className="shell__wordmark shell__hide">
            <span>PineBrook</span>
            <span>Accounts</span>
          </span>
        </Link>
        <button
          type="button"
          className="shell__collapse"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleCollapsed}
        >
          <Icon
            d={
              collapsed
                ? "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 3v18 M14 9l3 3-3 3"
                : "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 3v18 M16 15l-3-3 3-3"
            }
            size={18}
          />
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
        <div className="shell__items">
          <div className="shell__who shell__hide">
            <small>{ROLE_NAME[role]}</small>
            <strong>{organisation ?? "PineBrook Technologies"}</strong>
          </div>

          {canSwitchRole ? (
            <form action={switchRole} role="group" aria-label="Switch role" className="shell__roles shell__hide">
              {SWITCH_ROLES.map((option) => (
                <button key={option} type="submit" name="role" value={option} aria-pressed={option === role} className="shell__role">
                  {ROLE_NAME[option]}
                </button>
              ))}
            </form>
          ) : null}

          {GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => !item.permission || can(role, item.permission, modules)) }))
            .filter((group) => group.items.length)
            .map((group) => (
              <div key={group.label} className="shell__group">
                <span className="shell__label shell__hide">{group.label}</span>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className="shell__link"
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon d={item.icon} size={18} />
                    <span className="shell__hide">{item.label}</span>
                  </Link>
                ))}
              </div>
            ))}
        </div>

        <div className="shell__foot">
          <Link href={appPath("/account")} className="shell__account" title={collapsed ? name : undefined}>
            <span className="shell__avatar">{initials}</span>
            <span className="shell__me shell__hide">
              <strong>{name}</strong>
              <span>{email}</span>
            </span>
          </Link>
          {/* A different root layout, so this is a full page load of the website. */}
          <Link href="/" className="shell__link" title={collapsed ? "pinebrooktechnologies.com" : undefined}>
            <Icon d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" size={18} />
            <span className="shell__hide">pinebrooktechnologies.com</span>
          </Link>
          <form action={leave}>
            <button type="submit" className="shell__link shell__signout" title={collapsed ? "Sign Out" : undefined}>
              <Icon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9" size={18} />
              <span className="shell__hide">Sign Out</span>
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
