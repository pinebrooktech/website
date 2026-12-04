/**
 * The security audits PineBrook's hosting partners hold (TrustLogos on the sign-in page, TrustBand on Home and /dpdpa). They are the partners' own credentials, not PineBrook's,
 * and the panel says so. Only what each partner's published trust page states as an audit or certificate is listed (checked December 2026):
 * no HIPAA (it depends on a signed BAA and a plan, and is not a certification), no GDPR or DPDPA (neither has a certification),
 * and no SOC 1 (neither partner claims it). Re-check the sources before adding or changing a line.
 */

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

/** The sentence that says whose audits these are. The in-page band prints it; the logo row carries it in its accessible name. */
export const TRUST_NOTE = "Our hosting partners’ audits, not PineBrook’s own.";

/**
 * The claims as a row of monochrome logos, no text beside them: the two hosting partners and the two audits they hold. Each logo carries
 * its claim in its accessible name and tooltip, and the partner logos link to the partner's trust page. Shown under the sign-in pane.
 */
export function TrustLogos() {
  const vercel = PARTNERS[0];
  const neon = PARTNERS[1];
  return (
    <ul className="trust-logos" aria-label={`Hosted on audited infrastructure. ${TRUST_NOTE}`}>
      <li>
        <a href={vercel.href} target="_blank" rel="noopener noreferrer" title={`${vercel.name}, ${vercel.role}: ${vercel.proofs.join(", ")}`} aria-label={`${vercel.name}, ${vercel.role}: ${vercel.proofs.join(", ")}`}>
          <svg viewBox="0 0 92 24" height="20" aria-hidden="true">
            <path d="M10 3 19 19H1z" fill="currentColor" />
            <text x="26" y="17.5" fill="currentColor" style={{ font: "700 17px var(--font-display)", letterSpacing: "-0.03em" }}>Vercel</text>
          </svg>
        </a>
      </li>
      <li>
        <a href={neon.href} target="_blank" rel="noopener noreferrer" title={`${neon.name}, ${neon.role}: ${neon.proofs.join(", ")}`} aria-label={`${neon.name}, ${neon.role}: ${neon.proofs.join(", ")}`}>
          <svg viewBox="0 0 80 24" height="20" aria-hidden="true">
            <path fillRule="evenodd" fill="currentColor" d="M5 2h12a3 3 0 0 1 3 3v9.6c0 2.6-3.3 3.7-4.9 1.7L11 11v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm1.5 4v12h1.5v-9.6l7.5 9.1V6z" />
            <text x="26" y="17.5" fill="currentColor" style={{ font: "700 17px var(--font-display)", letterSpacing: "-0.02em" }}>Neon</text>
          </svg>
        </a>
      </li>
      <li>
        <span role="img" title="SOC 2 Type 2: audits held by our hosting partners" aria-label="SOC 2 Type 2: audits held by our hosting partners">
          <svg viewBox="0 0 40 40" height="44" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="0.75" />
            <text x="20" y="18.5" textAnchor="middle" fill="currentColor" style={{ font: "800 9px var(--font-display)" }}>SOC 2</text>
            <text x="20" y="27" textAnchor="middle" fill="currentColor" style={{ font: "700 5.5px var(--font-sans)", letterSpacing: "0.08em" }}>TYPE II</text>
          </svg>
        </span>
      </li>
      <li>
        <span role="img" title="ISO 27001: certificates held by our hosting partners" aria-label="ISO 27001: certificates held by our hosting partners">
          <svg viewBox="0 0 40 40" height="44" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <text x="20" y="18.5" textAnchor="middle" fill="currentColor" style={{ font: "800 9px var(--font-display)" }}>ISO</text>
            <path d="M11 21.5h18" stroke="currentColor" strokeWidth="0.75" />
            <text x="20" y="28.5" textAnchor="middle" fill="currentColor" style={{ font: "700 6.5px var(--font-sans)", letterSpacing: "0.04em" }}>27001</text>
          </svg>
        </span>
      </li>
    </ul>
  );
}
