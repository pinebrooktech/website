import Link from "next/link";
import "./site.css";

export const PARTNERS = [
  {
    name: "Vercel",
    role: "App hosting",
    proofs: ["SOC 2 Type 2", "ISO 27001:2022"],
    href: "https://security.vercel.com",
  },
  {
    name: "Neon",
    role: "Database",
    proofs: ["SOC 2 Type 2", "ISO 27001 (via Databricks)"],
    href: "https://trust.neon.com",
  },
];

export function TrustLogos() {
  const [vercel, neon] = PARTNERS;
  return (
    <div className="trust-group">
      <span>Hosted by</span>
      <ul className="trust-logos" aria-label="Infrastructure and compliance">
        <li>
          <a href="https://aws.amazon.com/security/" target="_blank" rel="noopener noreferrer" title="AWS" aria-label="AWS" style={{ textDecoration: "none" }}>
            <span style={{ font: "700 17px var(--font-display)", letterSpacing: "-0.03em" }}>AWS</span>
          </a>
        </li>
        <li>
          <a href={vercel.href} target="_blank" rel="noopener noreferrer" title={`${vercel.name}, ${vercel.role}`} aria-label={`${vercel.name}, ${vercel.role}`}>
            <svg viewBox="0 0 24 22" height="20" aria-hidden="true">
              <path d="M12 2 23 20H1z" fill="currentColor" />
            </svg>
          </a>
        </li>
        <li>
          <a href={neon.href} target="_blank" rel="noopener noreferrer" title={`${neon.name}, ${neon.role}`} aria-label={`${neon.name}, ${neon.role}`}>
            <svg viewBox="0 0 24 24" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M4.5 2h15A2.5 2.5 0 0 1 22 4.5v13.3c0 1.4-1.7 2.1-2.7 1.1L14 13.6V19.5A2.5 2.5 0 0 1 11.5 22h-7A2.5 2.5 0 0 1 2 19.5v-15A2.5 2.5 0 0 1 4.5 2Zm0 2.5v15h7V10a1.5 1.5 0 0 1 2.6-1.1l5.4 5.4V4.5h-15Z"
              />
            </svg>
          </a>
        </li>
        <li>
          <Link href="/dpdpa" title="DPDPA" aria-label="DPDPA">
            <svg viewBox="0 0 24 24" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2.5 4.5 5.8v5.7c0 5 3.2 9.4 7.5 10.5 4.3-1.1 7.5-5.5 7.5-10.5V5.8L12 2.5Z" />
              <path d="m9 12 2.2 2.2 4-4.2" />
            </svg>
          </Link>
        </li>
      </ul>
    </div>
  );
}
