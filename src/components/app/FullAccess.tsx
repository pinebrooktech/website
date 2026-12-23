import type { ReactNode } from "react";
import { requestFullAccess } from "@/app/(app)/id/(workspace)/dpdpa/actions";
import { Button, Card } from "@/components/ui";
import { RequestStatus } from "@/components/app/HelpRequest";
import { h2 } from "@/components/app/parts";
import type { Query } from "@/lib/queries";

const PERKS = ["Every finding, with the fix", "Action plan and evidence", "Full report PDF", "Full readiness score"];

function Check() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function FullAccess({ query, from, title = "Get full access", teaser, action = true, link }: { query: Query | null; from: string; title?: string; teaser?: string[]; action?: boolean; link?: { href: string; label: ReactNode } }) {
  const asked = query?.requestedAt ? query : null;
  return (
    <Card as="section" className="stack card--selected no-print full-access" aria-labelledby="full-access">
      <h2 id="full-access" style={h2}>
        {title}
      </h2>
      {teaser ? (
        <div className="locked locked--inline" aria-hidden="true" data-locked>
          {teaser.map((text) => (
            <div key={text} className="locked__row">
              <span className="locked__bar" />
              <span className="locked__text">{text}</span>
            </div>
          ))}
          <span className="locked__lock">
            <LockIcon />
            Full result
          </span>
        </div>
      ) : (
        <ul className="full-access__perks">
          {PERKS.map((perk) => (
            <li key={perk}>
              <Check />
              {perk}
            </li>
          ))}
        </ul>
      )}
      {link ? <Button href={link.href}>{link.label}</Button> : asked ? <RequestStatus query={asked} /> : action ? <FullAccessAction query={query} from={from} /> : null}
    </Card>
  );
}

export function FullAccessAction({ query, from }: { query: Query | null; from: string }) {
  if (query?.requestedAt) return null;
  return (
    <form action={requestFullAccess}>
      <input type="hidden" name="from" value={from} />
      <Button type="submit">Get Full Access</Button>
    </form>
  );
}
