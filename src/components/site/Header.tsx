"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { leave } from "@/app/(app)/id/(workspace)/account/actions";
import { Button } from "@/components/ui";
import { useInquiryModal } from "@/contexts/InquiryModalContext";
import { useSessionHint } from "@/contexts/SessionHintContext";
import { appPath } from "@/lib/paths";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";
import { menuItems, panelKeyDown } from "./menu-keys";
import { NAV, entryIsCurrent, type NavEntry } from "./nav";
import "./site.css";

const DESKTOP = "(min-width: 1240px)";
const CLOSE_DELAY_MS = 140;

function MenuLinks({ entry, pathname, onNavigate }: { entry: NavEntry; pathname: string | null; onNavigate: () => void }) {
  return (
    <div className="site-panel__cols" style={{ gridTemplateColumns: `repeat(${entry.groups.length}, minmax(15rem, 1fr))` }}>
      {entry.groups.map((group, index) => (
        <div key={group.heading ?? index} className="site-panel__group">
          {group.heading ? <p className="site-panel__heading">{group.heading}</p> : null}
          <ul className="site-panel__list">
            {group.links.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.href}>
                  <Link href={link.href} className="site-panel__link" aria-current={pathname === link.href ? "page" : undefined} onClick={onNavigate}>
                    <span className="site-panel__icon" aria-hidden="true"><Icon size={20} /></span>
                    <span className="site-panel__text">
                      <span className="site-panel__label">{link.label}</span>
                      <span className="site-panel__note">{link.note}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** One top-level entry on desktop: the label links to the section's page, the chevron opens its menu. Hover, focus and keys all work. */
function NavItem({
  entry, current, open, onOpenChange, pathname,
}: { entry: NavEntry; current: boolean; open: boolean; onOpenChange: (open: boolean) => void; pathname: string | null }) {
  const panelId = useId();
  const group = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const chevron = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const focusFirst = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (open && focusFirst.current) menuItems(panel.current)[0]?.focus();
    focusFirst.current = false;
  }, [open]);

  const openWithFirst = () => {
    focusFirst.current = true;
    if (open) menuItems(panel.current)[0]?.focus();
    else onOpenChange(true);
  };
  // Left and Right move along the top level (the links), the roving part of the bar.
  const sideways = (event: React.KeyboardEvent, from: HTMLElement) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const links = Array.from(from.closest("nav")?.querySelectorAll<HTMLElement>("[data-nav-link]") ?? []);
    const at = links.indexOf(group.current?.querySelector<HTMLElement>("[data-nav-link]") ?? from);
    const next = links[(at + (event.key === "ArrowRight" ? 1 : -1) + links.length) % links.length];
    if (next) {
      event.preventDefault();
      onOpenChange(false);
      next.focus();
    }
  };

  return (
    <div
      ref={group}
      className="site-nav__item"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(timer.current);
        onOpenChange(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        timer.current = window.setTimeout(() => onOpenChange(false), CLOSE_DELAY_MS);
      }}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(false);
      }}
      onKeyDown={(event) => {
        if (open) panelKeyDown(event, panel.current, () => onOpenChange(false), chevron.current);
      }}
    >
      <Link
        href={entry.href}
        data-nav-link
        className="site-nav__link"
        aria-current={current ? "page" : undefined}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            event.stopPropagation();
            openWithFirst();
          } else sideways(event, event.currentTarget);
        }}
      >
        {entry.label}
      </Link>
      <button
        ref={chevron}
        type="button"
        className="site-nav__toggle"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`${entry.label} menu`}
        onClick={() => onOpenChange(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            event.stopPropagation();
            openWithFirst();
          } else sideways(event, event.currentTarget);
        }}
      >
        <ChevronDown size={16} aria-hidden="true" data-open={open} />
      </button>
      {open ? (
        <div className="site-panel" id={panelId}>
          <div className="site-panel__inner" ref={panel}>
            <MenuLinks entry={entry} pathname={pathname} onNavigate={() => onOpenChange(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** The mobile menu: a modal sheet the height of the screen. The list scrolls inside it; Get in Touch and the account button stay pinned at the bottom. */
function MobileMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { openModal } = useInquiryModal();
  const { signedIn, name } = useSessionHint();
  const [expanded, setExpanded] = useState<string | null>(null);
  const uid = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  }, [open]);

  // Moving to another page closes the sheet.
  useEffect(() => onClose(), [pathname, onClose]);

  const getInTouch = () => {
    onClose();
    // Let the sheet close first, so focus returns to the menu button and the dialog hands it back there afterwards.
    window.setTimeout(() => openModal(), 0);
  };

  return (
    <dialog
      ref={dialog}
      className="site-sheet"
      data-theme="light"
      aria-label="Menu"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="site-sheet__top">
        <Logo onClick={onClose} />
        <button type="button" className="site-iconbtn" aria-label="Close menu" onClick={onClose}>
          <X size={24} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Mobile" className="site-sheet__scroll">
        <ul className="site-sheet__list">
          {NAV.map((entry) => {
            const isOpen = expanded === entry.label;
            const current = entryIsCurrent(entry, pathname);
            const id = `${uid}-${entry.label}`;
            return (
              <li key={entry.label} className="site-sheet__item">
                <div className="site-sheet__row">
                  <Link href={entry.href} className="site-sheet__link" aria-current={current ? "page" : undefined} onClick={onClose}>
                    {entry.label}
                  </Link>
                  <button
                    type="button"
                    className="site-iconbtn"
                    aria-expanded={isOpen}
                    aria-controls={id}
                    aria-label={`${entry.label} menu`}
                    onClick={() => setExpanded(isOpen ? null : entry.label)}
                  >
                    <ChevronDown size={20} aria-hidden="true" data-open={isOpen} className="site-chevron" />
                  </button>
                </div>
                <div id={id} hidden={!isOpen} className="site-sheet__sub">
                  {entry.groups.map((group, index) => (
                    <div key={group.heading ?? index}>
                      {group.heading ? <p className="site-panel__heading">{group.heading}</p> : null}
                      <ul className="site-sheet__sublist">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link href={link.href} className="site-sheet__sublink" aria-current={pathname === link.href ? "page" : undefined} onClick={onClose}>
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </li>
            );
          })}
          {signedIn ? (
            <li className="site-sheet__item">
              <div className="site-sheet__row">
                <span className="site-sheet__link site-sheet__link--static">{name || "Account"}</span>
              </div>
              <ul className="site-sheet__sublist site-sheet__sub">
                <li><Link href={appPath("/account")} className="site-sheet__sublink" onClick={onClose}>Your Account</Link></li>
                <li>
                  <form action={leave}>
                    <button type="submit" className="site-sheet__sublink site-sheet__sublink--button">Sign Out</button>
                  </form>
                </li>
              </ul>
            </li>
          ) : null}
        </ul>
      </nav>

      <div className="site-sheet__foot">
        {signedIn ? (
          <>
            <Button size="lg" href={appPath("/home")} onClick={onClose}>Open Workspace</Button>
            <Button size="lg" variant="secondary" onClick={getInTouch}>Get in Touch</Button>
          </>
        ) : (
          <>
            <Button size="lg" onClick={getInTouch}>Get in Touch</Button>
            <Button size="lg" variant="secondary" href={appPath("/signin")} onClick={onClose}>Sign In</Button>
          </>
        )}
      </div>
    </dialog>
  );
}

/**
 * The website's one header. Desktop: a glass bar with four menus; scrolled, it narrows to a pill that keeps Get in Touch and the account
 * entry. Below 1240px: the logo and a menu button that opens the full-height sheet. The same light glass on every page (no per-page colours).
 */
export function Header() {
  const pathname = usePathname();
  const { openModal } = useInquiryModal();
  const { signedIn } = useSessionHint();
  const [scrolled, setScrolled] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const accountId = useId();
  const bar = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menus close when the page changes, when a click lands outside the bar and when the window grows to the desktop layout.
  useEffect(() => setOpenKey(null), [pathname]);
  useEffect(() => {
    if (!openKey) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) setOpenKey(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openKey]);
  useEffect(() => {
    const query = window.matchMedia(DESKTOP);
    const onChange = () => {
      if (query.matches) setSheet(false);
      else setOpenKey(null);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const closeSheet = useCallback(() => setSheet(false), []);
  const setOpenFor = (key: string) => (next: boolean) => setOpenKey((current) => (next ? key : current === key ? null : current));

  return (
    <header className="site-header" data-scrolled={scrolled} data-theme="light">
      <a href="#main" className="site-skip">Skip to content</a>
      <div className="site-header__bar" ref={bar}>
        <Logo eager />

        <nav aria-label="Main" className="site-nav">
          {NAV.map((entry) => (
            <NavItem
              key={entry.label}
              entry={entry}
              current={entryIsCurrent(entry, pathname)}
              open={openKey === entry.label}
              onOpenChange={setOpenFor(entry.label)}
              pathname={pathname}
            />
          ))}
        </nav>

        <div className="site-header__end">
          <div className="site-account">
            {signedIn ? (
              <>
                <AccountMenu open={openKey === "account"} onOpenChange={setOpenFor("account")} panelId={accountId} />
                <Button href={appPath("/home")}>Open Workspace</Button>
              </>
            ) : (
              <Button variant="ghost" href={appPath("/signin")}>Sign In</Button>
            )}
          </div>
          <Button variant={signedIn ? "secondary" : "primary"} onClick={() => openModal()}>Get in Touch</Button>
        </div>

        <button
          ref={menuButton}
          type="button"
          className="site-iconbtn site-header__burger"
          aria-haspopup="dialog"
          aria-expanded={sheet}
          aria-label="Open menu"
          onClick={() => setSheet(true)}
        >
          <Menu size={24} aria-hidden="true" />
        </button>
      </div>
      <MobileMenu open={sheet} onClose={closeSheet} pathname={pathname} />
    </header>
  );
}
