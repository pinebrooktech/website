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

export const TRUST_NOTE = "Our hosting partners’ audits, not PineBrook’s own.";

export function TrustLogos() {
  const [vercel, neon] = PARTNERS;
  return (
    <div className="trust-group">
      <ul className="trust-logos" aria-label="Infrastructure and compliance">
        <li>
          <a href="https://aws.amazon.com/security/" target="_blank" rel="noopener noreferrer" title="AWS" aria-label="AWS">
            <svg viewBox="0 0 56 26" height="22" aria-hidden="true">
              <path
                d="M15.8 12.7c0 .7.1 1.3.2 1.7.2.4.4.8.7 1.3.1.2.2.3.2.5 0 .2-.1.4-.4.6l-1.3.9c-.2.1-.4.2-.5.2-.2 0-.4-.1-.6-.3-.3-.3-.5-.6-.7-1-.2-.4-.4-.8-.6-1.3-1.5 1.8-3.4 2.7-5.7 2.7-1.6 0-2.9-.5-3.9-1.4-1-.9-1.5-2.1-1.5-3.6 0-1.6.6-2.9 1.7-3.9 1.1-1 2.7-1.4 4.6-1.4.6 0 1.3.1 2 .2.7.1 1.4.2 2.2.4V7c0-1.4-.3-2.4-.9-3-.6-.6-1.6-.9-3-.9-.7 0-1.4.1-2.1.3-.7.2-1.4.4-2.1.7-.3.1-.5.2-.7.3-.2 0-.3.1-.4.1-.3 0-.5-.2-.5-.7V2.7c0-.4.1-.7.2-.8.1-.2.4-.3.8-.5.7-.3 1.5-.6 2.4-.8 1-.2 2-.3 3.1-.3 2.4 0 4.1.5 5.3 1.6 1.1 1.1 1.7 2.7 1.7 4.9v6zm-7.8 2.8c.6 0 1.3-.1 2-.4.7-.3 1.3-.8 1.8-1.5.3-.4.5-.8.6-1.3.1-.5.2-1.1.2-1.8v-.9c-.6-.1-1.2-.2-1.8-.3-.6-.1-1.2-.1-1.8-.1-1.3 0-2.2.3-2.9.8-.7.5-1 1.2-1 2.2 0 .9.2 1.6.7 2 .5.5 1.2.7 2.2.7zm14.6 2.2c-.3 0-.6-.1-.8-.2-.2-.2-.3-.5-.5-.9L17.6 3c-.1-.4-.2-.7-.2-.8 0-.3.2-.5.5-.5h2c.4 0 .6.1.8.2.2.1.3.4.5.9l2.6 10.3 2.4-10.3c.1-.4.2-.7.4-.9.2-.1.5-.2.8-.2h1.6c.4 0 .6.1.8.2.2.1.3.4.4.9l2.4 10.4L35 2.8c.1-.4.3-.7.5-.9.2-.1.4-.2.8-.2h1.9c.3 0 .5.2.5.5 0 .1 0 .2-.1.4 0 .1-.1.3-.1.5l-3.8 13.6c-.1.4-.3.7-.5.9-.2.2-.5.2-.8.2h-1.8c-.4 0-.6-.1-.8-.2-.2-.2-.3-.5-.4-.9l-2.4-10-2.4 10c-.1.4-.2.7-.4.9-.2.2-.5.2-.8.2h-1.8zm23.4.5c-1 0-2-.1-2.9-.3-.9-.2-1.7-.5-2.2-.8-.3-.2-.5-.4-.6-.6-.1-.2-.1-.4-.1-.6v-1.1c0-.5.2-.7.5-.7.1 0 .3 0 .4.1l.6.3c.6.3 1.3.5 2 .7.7.2 1.5.2 2.2.2 1.2 0 2.1-.2 2.7-.6.6-.4.9-1 .9-1.8 0-.5-.2-.9-.5-1.3-.3-.3-.9-.7-1.9-1l-2.7-.9c-1.4-.4-2.4-1.1-3-1.9-.6-.8-.9-1.8-.9-2.8 0-.8.2-1.5.5-2.2.4-.6.8-1.2 1.4-1.6.6-.4 1.3-.8 2.1-1 .8-.2 1.7-.3 2.6-.3.5 0 .9 0 1.4.1.5.1.9.1 1.3.2.4.1.8.2 1.1.3.3.1.6.3.8.4.3.2.5.4.6.5.1.2.2.4.2.7v1c0 .5-.2.7-.5.7-.2 0-.5-.1-.9-.3-1.3-.6-2.7-.9-4.1-.9-1.1 0-1.9.2-2.5.5-.6.3-.9.9-.9 1.7 0 .5.2 1 .6 1.3.4.4 1.1.7 2.1 1l2.7.9c1.3.4 2.3 1 2.9 1.8.6.8.9 1.7.9 2.7 0 .8-.2 1.6-.5 2.2-.3.7-.8 1.2-1.4 1.7-.6.5-1.4.8-2.2 1.1-.9.2-1.8.3-2.8.3z"
                fill="currentColor"
              />
              <path
                d="M49.5 21.3c-5.9 4.4-14.5 6.7-21.9 6.7-10.4 0-19.7-3.8-26.8-10.2-.6-.5-.1-1.2.6-.8 7.6 4.4 17.1 7.1 26.8 7.1 6.6 0 13.8-1.4 20.5-4.2 1-.4 1.8.7.8 1.4z"
                fill="currentColor"
              />
              <path
                d="M52 18.5c-.8-1-5-.5-6.9-.2-.6.1-.7-.4-.1-.8 3.4-2.4 8.9-1.7 9.5-.9.7.8-.2 6.3-3.3 8.9-.5.4-.9.2-.7-.3.7-1.7 2.3-5.7 1.5-6.7z"
                fill="currentColor"
              />
            </svg>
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
