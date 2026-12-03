/**
 * The corner badge: the security audits PineBrook's hosting partners hold. They are the partners' own credentials, not PineBrook's,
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

/** The sentence that says whose audits these are. The corner badge and the in-page band both print it. */
export const TRUST_NOTE = "Our hosting partners’ audits, not PineBrook’s own.";

export function Trust() {
  return (
    <details className="trust">
      <summary aria-label="Security audits held by our hosting partners">
        <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </summary>
      <div className="trust__panel">
        <p className="trust__title">Hosted on audited infrastructure</p>
        <ul>
          {PARTNERS.map((partner) => (
            <li key={partner.name}>
              <a href={partner.href} target="_blank" rel="noopener noreferrer">
                <strong>{partner.name}</strong>
                <small>{partner.role}</small>
              </a>
              <span className="trust__chips">
                {partner.proofs.map((proof) => (
                  <b key={proof}>{proof}</b>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className="trust__fine">{TRUST_NOTE} Tap a partner to see its trust page.</p>
      </div>
    </details>
  );
}
