"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { leave } from "@/app/(app)/id/(workspace)/account/actions";
import { appPath } from "@/lib/paths";
import { useSessionHint } from "@/contexts/SessionHintContext";
import { panelKeyDown } from "./menu-keys";

/** The signed-in person's menu in the header: Workspace, Your account, Sign Out. Opening and closing is owned by the header (one menu open at a time). */
export function AccountMenu({ open, onOpenChange, panelId }: { open: boolean; onOpenChange: (open: boolean, focusFirst?: boolean) => void; panelId: string }) {
  const { name, initials } = useSessionHint();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Arrow Down on the closed button opens the menu with the first item focused; the header sets `focusFirst` through this ref.
  const focusFirst = useRef(false);
  useEffect(() => {
    if (open && focusFirst.current) panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    focusFirst.current = false;
  }, [open]);

  return (
    <div
      className="site-account__menu"
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(false);
      }}
      onKeyDown={(event) => {
        if (open) panelKeyDown(event, panel.current, () => onOpenChange(false), trigger.current);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="site-avatar"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${initials || "?"} account menu, ${name || "signed in"}`}
        onClick={() => onOpenChange(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            event.stopPropagation();
            focusFirst.current = true;
            if (open) panel.current?.querySelector<HTMLElement>("a, button")?.focus();
            else onOpenChange(true, true);
          }
        }}
      >
        <span className="site-avatar__initials" aria-hidden="true">{initials || "?"}</span>
        <ChevronDown className="site-avatar__chevron" size={16} aria-hidden="true" data-open={open} />
      </button>
      {open ? (
        <div className="site-panel site-panel--end" id={panelId}>
          <div className="site-panel__inner site-panel__inner--narrow" ref={panel}>
            <p className="site-panel__who">{name}</p>
            <div role="menu" aria-label="Account">
              <Link role="menuitem" href={appPath("/home")} className="site-panel__row" onClick={() => onOpenChange(false)}>Workspace</Link>
              <Link role="menuitem" href={appPath("/account")} className="site-panel__row" onClick={() => onOpenChange(false)}>Your Account</Link>
              <form action={leave} role="none">
                <button role="menuitem" type="submit" className="site-panel__row">Sign Out</button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
