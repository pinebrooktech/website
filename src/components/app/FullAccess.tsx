import { requestFullAccess } from "@/app/(app)/id/(workspace)/dpdpa/actions";
import { Button } from "@/components/app/Button";
import { RequestStatus } from "@/components/app/HelpRequest";
import { card, h2 } from "@/components/app/parts";
import type { Query } from "@/lib/queries";

const PERKS = ["Every finding, with the fix", "Action plan and evidence", "PDF and JSON downloads", "Full readiness score"];

function Check() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

/**
 * A guest's one way to become a client: a click asks the PineBrook team, who open full access in People and
 * access. Once asked, the card shows the request's status and the team's reply instead of the button. Pass
 * `teaser` (what is hidden) to show it blurred behind a lock, as on a partial result; without it the card lists what full access adds.
 */
export function FullAccess({ query, from, title = "Get full access", teaser, action = true }: { query: Query | null; from: string; title?: string; teaser?: string[]; action?: boolean }) {
  const asked = query?.requestedAt ? query : null;
  return (
    <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="full-access" className="no-print full-access">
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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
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
      {asked ? <RequestStatus query={asked} /> : action ? <FullAccessAction query={query} from={from} /> : null}
    </section>
  );
}

/** The button alone, for a page header where it stays in reach. Pass `action={false}` to the card so it does not show a second one. */
export function FullAccessAction({ query, from }: { query: Query | null; from: string }) {
  if (query?.requestedAt) return null;
  return (
    <form action={requestFullAccess}>
      <input type="hidden" name="from" value={from} />
      <Button type="submit">Get Full Access</Button>
    </form>
  );
}
