"use client";

import { useState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "./Button";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu, X, Home, ChevronDown, Compass, Layers, Zap, ClipboardCheck,
  Gauge, Wrench, ShieldCheck, Building2, Users,
  UserRound, HelpCircle, HeartPulse, Landmark, Truck, Route, MessageSquare, type LucideIcon,
} from "lucide-react";
import { useInquiryModal } from "../contexts/InquiryModalContext";

// Pages whose top section is light, so the transparent header needs dark links there.
const LIGHT_TOP_ROUTES = ["/dpdpa", "/privacy", "/capabilities", "/contact"];

type MenuLink = { label: string; href: string; note: string; icon: LucideIcon };
type MenuGroup = { heading?: string; links: MenuLink[] };
type NavEntry = { label: string; href: string; menu: MenuGroup[] };

// Hover menus. DPDPA order follows the approved page designs; the anchors match section ids on each page.
const capabilitiesMenu: MenuGroup[] = [
  {
    links: [
      { label: "Digital Advisory", href: "/capabilities#advisory", note: "Technology leadership", icon: Compass },
      { label: "Global Capability Centre", href: "/capabilities#gcc", note: "Operate better, spend less", icon: Layers },
      { label: "Productivity Engineering", href: "/capabilities#productivity", note: "Automate and accelerate", icon: Zap },
    ],
  },
];

const dpdpaMenu: MenuGroup[] = [
  {
    heading: "Services",
    links: [
      { label: "Readiness assessment", href: "/dpdpa/readiness", note: "Score your gaps in minutes", icon: Gauge },
      { label: "Consulting", href: "/dpdpa/services/consulting", note: "Know where you stand", icon: ClipboardCheck },
      { label: "Implementation", href: "/dpdpa/services/implementation", note: "Fix it, safely", icon: Wrench },
      { label: "Governance", href: "/dpdpa/services/governance", note: "Keep it working", icon: ShieldCheck },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Industries", href: "/dpdpa/industries", note: "Sector by sector", icon: Building2 },
      { label: "For organisations", href: "/dpdpa/organisations", note: "By size", icon: Users },
      { label: "For professionals", href: "/dpdpa/professionals", note: "By role", icon: UserRound },
      { label: "FAQ and glossary", href: "/dpdpa/resources", note: "Your questions, answered", icon: HelpCircle },
    ],
  },
];

const industriesMenu: MenuGroup[] = [
  {
    links: [
      { label: "Healthcare Analytics", href: "/industries#healthcare", note: "Data pipelines, HIPAA-ready", icon: HeartPulse },
      { label: "Global Manufacturing", href: "/industries#manufacturing", note: "Unified GCC delivery", icon: Landmark },
      { label: "Pharma Distribution", href: "/industries#pharma", note: "AI order processing", icon: Truck },
      { label: "Global Mid-market", href: "/industries#midmarket", note: "Scale without headcount", icon: Building2 },
    ],
  },
];

const missionMenu: MenuGroup[] = [
  {
    links: [
      { label: "How we close the gap", href: "/mission#approach", note: "Assess, build, operate, scale", icon: Route },
      { label: "Leadership", href: "/mission#leadership", note: "The people behind PineBrook", icon: Users },
    ],
  },
];

const contactMenu: MenuGroup[] = [
  {
    links: [
      { label: "Contact us", href: "/contact", note: "Talk to our leadership team", icon: MessageSquare },
      { label: "Privacy", href: "/privacy", note: "How we handle your data", icon: ShieldCheck },
    ],
  },
];

const navItems: NavEntry[] = [
  { label: "Capabilities", href: "/capabilities", menu: capabilitiesMenu },
  { label: "DPDPA", href: "/dpdpa", menu: dpdpaMenu },
  { label: "Industries", href: "/industries", menu: industriesMenu },
  { label: "Mission", href: "/mission", menu: missionMenu },
  { label: "Contact", href: "/contact", menu: contactMenu },
];

const ctaClass =
  "bg-[#0066D6] hover:bg-[#0053b0] text-white shadow-none hover:shadow-none font-semibold text-base rounded-[10px] h-auto px-[22px] py-3 focus-visible:ring-2 focus-visible:ring-[#0066D6] focus-visible:ring-offset-2";

/** Desktop nav item with a dropdown. Opens on hover or keyboard focus, closes on Escape or when focus leaves. */
function MenuItem({
  item,
  active,
  linkClass,
  underlineClass,
  pathname,
}: {
  item: NavEntry;
  active: boolean;
  linkClass: string;
  underlineClass: string;
  pathname: string | null;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onFocus={() => setOpen(true)}
        className={`${linkClass} inline-flex items-center gap-1`}
      >
        {item.label}
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        <span className={`${underlineClass} ${active || open ? "w-full" : "w-0 group-hover:w-full"}`}></span>
      </Link>
      {open && (
        <div id={panelId} className="absolute left-1/2 -translate-x-1/2 top-full pt-4 z-50">
          <div
            className="grid gap-x-2 rounded-2xl bg-white border border-[#dde4f0] shadow-[0_16px_48px_rgba(11,19,38,0.14)] p-3 text-left"
            style={{ gridTemplateColumns: `repeat(${item.menu.length}, minmax(260px, 1fr))` }}
          >
            {item.menu.map((group, gi) => (
              <div key={group.heading ?? gi} className="py-1">
                {group.heading && (
                  <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-[#566485]">{group.heading}</div>
                )}
                <ul className="list-none m-0 p-0">
                  {group.links.map((l) => {
                    const Icon = l.icon;
                    return (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#0b1326] hover:bg-[#eef3fb] focus-visible:bg-[#eef3fb] focus-visible:outline-none transition-colors"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#dde4f0] bg-white">
                            <Icon className="h-5 w-5 text-[#0066D6]" aria-hidden="true" />
                          </span>
                          <span className="flex flex-col">
                            <span className="text-base font-semibold leading-tight">{l.label}</span>
                            <span className="text-sm text-[#566485]">{l.note}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Logo({ eager = false }: { eager?: boolean }) {
  return (
    <>
      <img
        src="/logo.webp"
        alt="PineBrook Logo Icon"
        width="44"
        height="44"
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="h-11 w-auto object-contain flex-shrink-0"
      />
      <img
        src="/pinebrook_logo.webp"
        alt="PineBrook Technologies"
        width="88"
        height="44"
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="h-11 w-auto object-contain flex-shrink-0"
      />
    </>
  );
}

const logoBox =
  "bg-white p-1 rounded-xl border border-[#dde4f0] shadow-[0_4px_20px_rgba(11,19,38,0.06)] transition-opacity duration-300 hover:opacity-85 flex items-center gap-1";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openModal } = useInquiryModal();
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const lightTop = LIGHT_TOP_ROUTES.some((r) => isActive(r));
  const topLink = lightTop ? "text-[#0b1326]" : "text-white";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* 1. Default Transparent Fixed Navbar (visible when NOT scrolled) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-in-out ${
          isScrolled ? "opacity-0 -translate-y-full pointer-events-none" : "opacity-100 py-6 px-6 bg-transparent"
        }`}
      >
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between md:grid md:grid-cols-3">
          <div className="flex items-center justify-start">
            <Link href="/" className="premium-wordmark-container bg-white/95 backdrop-blur-sm p-1 rounded-xl border border-white/20 shadow-[0_4px_20px_rgba(255,255,255,0.15)] transition-all duration-300 hover:bg-white flex items-center gap-1">
              <Logo eager />
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav aria-label="Main" className="hidden md:flex items-center justify-center gap-10">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <MenuItem
                  key={item.label}
                  item={item}
                  active={active}
                  pathname={pathname}
                  linkClass={`text-m font-medium ${topLink} transition-colors relative group`}
                  underlineClass="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-brand-primary transition-all duration-300 ease-out"
                />
              );
            })}
          </nav>

          <div className="hidden md:flex items-center justify-end gap-4">
            <Button className="group" onClick={openModal}>
              Get in Touch
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className={`md:hidden ${topLink} p-2 -mr-2 rounded-lg`}
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open Menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* 2. Floating Dock Navbar (slides down when scrolled, desktop only) */}
      <AnimatePresence>
        {isScrolled && (
          <motion.div
            initial={{ y: -100, x: "-50%", opacity: 0 }}
            animate={{ y: 0, x: "-50%", opacity: 1 }}
            exit={{ y: -100, x: "-50%", opacity: 0 }}
            transition={{ type: "tween", ease: "easeIn", duration: 0.3 }}
            className="hidden md:flex fixed top-4 left-1/2 z-50 rounded-full bg-white/90 backdrop-blur-lg border border-[#dde4f0] py-2.5 px-6 shadow-[0_8px_32px_rgba(11,19,38,0.10)] items-center justify-center gap-4"
          >
            <Link
              href="/"
              aria-label="Home"
              onClick={(e) => {
                if (window.location.pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="text-[#0b1326] hover:text-[#0066D6] transition-colors flex items-center justify-center relative group p-1.5 rounded-full hover:bg-[#eef3fb]"
            >
              <Home className="w-5 h-5" />
            </Link>
            <div className="w-px h-5 bg-[#c3d0ea]"></div>
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <MenuItem
                  key={item.label}
                  item={item}
                  active={active}
                  pathname={pathname}
                  linkClass="text-base font-medium text-[#0b1326] hover:text-[#0053b0] transition-colors relative group px-2"
                  underlineClass="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-[#0066D6] transition-all duration-300 ease-out"
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Floating Mobile Hamburger Trigger (visible when scrolled on mobile viewports) */}
      <AnimatePresence>
        {isScrolled && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="md:hidden fixed top-6 right-6 z-50 p-3 rounded-full bg-white/90 backdrop-blur-lg border border-[#dde4f0] shadow-[0_8px_24px_rgba(11,19,38,0.12)] text-[#0b1326] hover:bg-white transition-colors"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open Menu"
          >
            <Menu className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-50 bg-[#fbfcfe] p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-8">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className={logoBox}>
                <Logo />
              </Link>
              <button
                className="text-[#0b1326] p-2 -mr-2 rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex flex-col items-center justify-center gap-8 flex-1 my-8">
              {navItems.map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-4">
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`text-3xl font-display font-medium transition-colors text-center ${
                      isActive(item.href) ? "text-[#0066D6]" : "text-[#0b1326] hover:text-[#0066D6]"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                  {item.menu.length > 0 && (
                    <ul className="list-none m-0 p-0 flex flex-col items-center gap-3">
                      {item.menu.flatMap((g) => g.links).map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            aria-current={pathname === l.href ? "page" : undefined}
                            className={`text-lg font-medium transition-colors ${pathname === l.href ? "text-[#0066D6]" : "text-[#374662] hover:text-[#0066D6]"}`}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
            <div className="flex flex-col gap-4 w-full max-w-sm mx-auto">
              <Button
                className={`w-full justify-center group py-4 text-lg ${ctaClass}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  openModal();
                }}
              >
                Get in Touch
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
