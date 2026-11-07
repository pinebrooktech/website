"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "./Button";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Home } from "lucide-react";
import { useInquiryModal } from "../contexts/InquiryModalContext";

// Pages whose top section is light, so the transparent header needs dark links there.
const LIGHT_TOP_ROUTES = ["/dpdpa", "/privacy"];

const navItems = [
  { label: "Capabilities", href: "/capabilities" },
  { label: "DPDPA", href: "/dpdpa" },
  { label: "Industries", href: "/industries" },
  { label: "Mission", href: "/mission" },
  { label: "Contact", href: "/contact" },
];

const ctaClass =
  "bg-[#0066D6] hover:bg-[#0053b0] text-white shadow-none hover:shadow-none font-semibold text-base rounded-[10px] h-auto px-[22px] py-3 focus-visible:ring-2 focus-visible:ring-[#0066D6] focus-visible:ring-offset-2";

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
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-m font-medium ${topLink} transition-colors relative group`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-brand-primary transition-all duration-300 ease-out ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  ></span>
                </Link>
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
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="text-base font-medium text-[#0b1326] hover:text-[#0053b0] transition-colors relative group px-2"
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-[#0066D6] transition-all duration-300 ease-out ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  ></span>
                </Link>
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
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`text-3xl font-display font-medium transition-colors text-center ${
                    isActive(item.href) ? "text-[#0066D6]" : "text-[#0b1326] hover:text-[#0066D6]"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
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
