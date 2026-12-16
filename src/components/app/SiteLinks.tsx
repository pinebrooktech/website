import Link from "next/link";

const LINKS = [
  { href: "/", label: "Website" },
  { href: "/dpdpa", label: "DPDPA Knowledge" },
  { href: "/mission", label: "About PineBrook" },
] as const;

export function SiteLinks() {
  return (
    <nav className="page-site no-print" aria-label="PineBrook website">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
