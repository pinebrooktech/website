import { Badge, Band, Card, SectionHeading } from "../ui";
import { PARTNERS, TRUST_NOTE } from "./Trust";

/**
 * The hosting partners' security audits, as a band for Home and /dpdpa. The list and its limits are Trust.tsx's (one source, shared
 * with the sign-in page's corner badge): only what each partner's trust page states, and always as the partner's, not PineBrook's.
 */
export function TrustBand() {
  return (
    <Band tone="alt" id="trust" className="scroll-mt-24" aria-label="Security audits held by our hosting partners">
      <div className="flex flex-col gap-10">
        <SectionHeading as="h2" title="Hosted on" accent="audited infrastructure." lead="Your data sits with providers that hold independent security audits." />
        <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
          {PARTNERS.map((partner) => (
            <li key={partner.name} className="flex">
              <Card as="a" href={partner.href} target="_blank" rel="noopener noreferrer" interactive className="flex w-full flex-col gap-4 no-underline">
                <span className="flex items-baseline justify-between gap-4">
                  <strong className="font-display text-2xl font-medium text-ink">{partner.name}</strong>
                  <span className="text-sm text-text-muted">{partner.role}</span>
                </span>
                <span className="flex flex-wrap gap-2">
                  {partner.proofs.map((proof) => (
                    <Badge key={proof} tone="ok">{proof}</Badge>
                  ))}
                </span>
              </Card>
            </li>
          ))}
        </ul>
        <p className="m-0 text-sm text-text-muted">{TRUST_NOTE} Select a partner to see its trust page.</p>
      </div>
    </Band>
  );
}
