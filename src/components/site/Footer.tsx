"use client";

import Link from "next/link";
import { DATA_CONTACT } from "@/components/ConsentNotice";
import { useSessionHint } from "@/contexts/SessionHintContext";
import { appPath } from "@/lib/paths";
import { Logo } from "./Logo";
import { FOOTER_SOLUTIONS, NAV } from "./nav";
import "./site.css";

const COMPANY = [
  { label: "Capabilities", href: "/capabilities" },
  { label: "Industries", href: "/industries" },
  { label: "Mission", href: "/mission" },
  { label: "How we close the gap", href: "/mission#approach" },
  { label: "Leadership", href: "/mission#leadership" },
  { label: "Contact", href: "/contact" },
];
const DPDPA = NAV.find((entry) => entry.label === "DPDPA")!.groups.flatMap((group) => group.links);
const ADDRESS = "518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, Uttarakhand, India 248001";
const MAPS = "https://www.google.com/maps/search/?api=1&query=PineBrook+Technologies%2C+IT+Park%2C+Dehradun";
// The keyless Google Maps embed (no API key, no cookies until the visitor interacts). next.config.ts allows it in frame-src.
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(`PineBrook Technologies, ${ADDRESS}`)}&z=16&output=embed`;

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="site-footer__col">
      <h2 className="site-footer__heading">{title}</h2>
      <ul className="site-footer__list">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="site-footer__link">{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The website's one footer: brand and office, Solutions from the catalogue, DPDPA, Company, Account (Sign In or Workspace), the office map, then the legal line. */
export function Footer() {
  const { signedIn } = useSessionHint();
  return (
    <footer className="site-footer" data-theme="light">
      <div className="site-footer__wrap">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo />
            <p className="site-footer__tagline">Simplifying IT. Accelerating Growth. Enterprise expertise.</p>
            <address className="site-footer__address">
              {ADDRESS}
              <br />
              <a href={`mailto:${DATA_CONTACT}`} className="site-footer__link">{DATA_CONTACT}</a>
              <br />
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="site-footer__link">Get directions</a>
              {" · "}
              <a href="https://www.linkedin.com/company/pinebrook-technologies" target="_blank" rel="noopener noreferrer" className="site-footer__link">LinkedIn</a>
            </address>
          </div>
          <nav aria-label="Footer" className="site-footer__cols">
            <Column title="Solutions" links={FOOTER_SOLUTIONS} />
            <Column title="DPDPA" links={DPDPA} />
            <Column title="Company" links={COMPANY} />
            <Column title="Account" links={signedIn ? [{ label: "Workspace", href: appPath("/home") }] : [{ label: "Sign In", href: appPath("/signin") }]} />
          </nav>
        </div>
        <div className="site-footer__map">
          <iframe
            title="PineBrook Technologies office on Google Maps"
            src={MAP_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <div className="site-footer__legal">
          <p>© 2026 PINEBROOK TECHNOLOGIES PVT LTD.</p>
          <Link href="/privacy" className="site-footer__link">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}

/** A one-line footer for the sign-in page, which has to fit on one screen. */
export function SlimFooter() {
  return (
    <footer className="site-slimfoot" data-theme="light">
      <p>© 2026 PINEBROOK TECHNOLOGIES PVT LTD.</p>
      <nav aria-label="Footer">
        <Link href="/privacy" className="site-footer__link">Privacy Policy</Link>
        <Link href="/contact" className="site-footer__link">Contact</Link>
      </nav>
    </footer>
  );
}
