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

export const TRUST_NOTE = "Our hosting partners’ audits, not PineBrook’s own.";

export function TrustLogos() {
  const vercel = PARTNERS[0];
  return (
    <div className="trust-group">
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
          <span style={{ font: "700 15px/20px var(--font-display)", letterSpacing: "-0.02em" }}>Hosted on AWS</span>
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
      <p className="trust-group__note">{TRUST_NOTE}</p>
    </div>
  );
}
