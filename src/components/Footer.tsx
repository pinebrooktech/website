"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DATA_CONTACT } from "./ConsentNotice";

// Footer surface tokens. Default: the site's cool light theme.
// /dpdpa uses its slightly shifted variant of the same cool palette, so the footer continues that page.
const COOL = { "--f-bg": "#fbfcfe", "--f-rule": "#dde4f0", "--f-muted": "#3a4660", "--f-card": "#eef3fb", "--f-edge": "#c3d0ea" };
const DPDPA = { "--f-bg": "#f8fafd", "--f-rule": "#d9e2f1", "--f-muted": "#374662", "--f-card": "#eaf0f9", "--f-edge": "#bfcee9" };
const DPDPA_ROUTES = ["/dpdpa", "/privacy"];

const linkClass = "text-[15px] text-[color:var(--f-muted)] hover:text-[#0053b0] transition-colors";
const headClass = "eyebrow text-[13px] tracking-[0.12em] font-semibold text-[#0b1326] mb-4";

export function Footer() {
  const pathname = usePathname();
  const shifted = DPDPA_ROUTES.some((r) => pathname === r || pathname?.startsWith(r + "/"));

  return (
    <footer
      style={(shifted ? DPDPA : COOL) as React.CSSProperties}
      className="bg-[color:var(--f-bg)] text-[#0b1326] pt-14 pb-12 border-t border-[color:var(--f-rule)]"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-16">

          {/* Brand Col */}
          <div className="lg:col-span-2 flex flex-col items-start gap-6">
            <Link href="/" className="bg-white p-1 rounded-xl border border-[color:var(--f-rule)] shadow-[0_4px_20px_rgba(11,19,38,0.06)] transition-opacity duration-300 hover:opacity-85 flex items-center gap-1">
              <img
                src="/logo.webp"
                alt="PineBrook Logo Icon"
                width="44"
                height="44"
                loading="lazy"
                className="h-11 w-auto object-contain flex-shrink-0"
              />
              <img
                src="/pinebrook_logo.webp"
                alt="PineBrook Technologies"
                width="88"
                height="44"
                loading="lazy"
                className="h-11 w-auto object-contain flex-shrink-0"
              />
            </Link>
            <p className="m-0 text-[15px] leading-relaxed text-[color:var(--f-muted)]">
              Simplifying IT. <br />
              Accelerating Growth. <br />
              Enterprise expertise.
            </p>
          </div>

          {/* Links Col 1 */}
          <div>
            <div className={headClass}>SOLUTIONS</div>
            <ul className="list-none m-0 p-0 flex flex-col gap-4">
              {[
                { label: "Managed Operations", href: "/#solutions" },
                { label: "AI & Automation", href: "/#solutions" },
                { label: "Digital Advisory", href: "/#solutions" },
                { label: "DPDPA Compliance", href: "/dpdpa" },
                { label: "Global Delivery", href: "/mission" }
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className={linkClass}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Col 2 */}
          <div>
            <div className={headClass}>COMPANY</div>
            <ul className="list-none m-0 p-0 flex flex-col gap-4">
              {[
                { label: "Capabilities", href: "/capabilities" },
                { label: "Industries", href: "/industries" },
                { label: "Mission", href: "/mission" },
                { label: "Contact", href: "/contact" }
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className={linkClass}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Map Col */}
          <div className="lg:col-span-1 flex lg:justify-end">
            <div className="w-full lg:w-[300px] aspect-[4/3] lg:aspect-auto lg:h-[220px] overflow-hidden rounded-xl border border-[color:var(--f-edge)] bg-[color:var(--f-card)]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d539.9770747203743!2d78.0880842!3d30.3653618!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3908d76678504689%3A0x2568cd7dfedfd167!2sPineBrook%20Technologies!5e1!3m2!1sen!2sin!4v1783490942652!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="PineBrook Technologies Office Map"
                className="w-full h-full block"
              ></iframe>
            </div>
          </div>

        </div>

        {/* Contact details in one line */}
        <div className="py-6 border-t border-[color:var(--f-rule)] flex flex-col md:flex-row flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[13px] text-[color:var(--f-muted)]">
          <div className="flex flex-col md:flex-row md:items-center gap-x-6 gap-y-2">
            <span>
              <strong className="font-semibold text-[#0b1326]">Location:</strong>{" "}
              518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, India, 248001
            </span>
            <span>
              <strong className="font-semibold text-[#0b1326]">Data protection and Contact:</strong>{" "}
              <a href={`mailto:${DATA_CONTACT || "info@pinebrooktechnologies.com"}`} className="text-[#0053b0] hover:text-[#0066D6] transition-colors">{DATA_CONTACT || "info@pinebrooktechnologies.com"}</a>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://www.linkedin.com/company/pinebrook-technologies" target="_blank" rel="noopener noreferrer" className="hover:text-[#0053b0] transition-colors flex items-center gap-1.5">
              <svg aria-hidden="true" className="w-4 h-4 fill-current text-[#0A66C2]" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              <span>LinkedIn</span>
            </a>
            <span className="text-[color:var(--f-edge)]" aria-hidden="true">|</span>
            <a href="#" className="hover:text-[#0053b0] transition-colors flex items-center gap-1.5">
              <svg aria-hidden="true" className="w-4 h-4 fill-current text-[#1877F2]" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              <span>Facebook</span>
            </a>
          </div>
        </div>

        <div className="pt-7 border-t border-[color:var(--f-rule)] flex flex-col md:grid md:grid-cols-3 items-center gap-4 text-[13px] text-[color:var(--f-muted)]">
          <p className="m-0 text-center md:text-left">© 2026 PINEBROOK TECHNOLOGIES PVT LTD.</p>
          <div className="flex items-center justify-center gap-6 text-center">
            <Link href="/privacy" className="hover:text-[#0053b0] transition-colors">Privacy Policy</Link>
            <a href="#" className="hover:text-[#0053b0] transition-colors">Terms of Service</a>
          </div>
          <div className="hidden md:block" aria-hidden="true" />
        </div>

      </div>
    </footer>
  );
}
