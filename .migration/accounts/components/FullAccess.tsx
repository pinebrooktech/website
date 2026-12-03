import { requestFullAccess } from "@/app/(workspace)/dpdpa/actions";
import { Button } from "@/components/Button";
import { RequestStatus } from "@/components/HelpRequest";
import { card, h2 } from "@/components/parts";
import type { Query } from "@/lib/queries";

const PERKS = ["Every finding, with the fix", "Action plan and evidence", "PDF and JSON downloads", "10 scans a day"];

function Check() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

/**
 * A guest's way to become a client: one click asks the PineBrook team, who open full access in People and
 * access. Once asked, the card shows the request's status and the team's reply instead of the button.
 */
export function FullAccess({ query, from, title = "Get full access" }: { query: Query | null; from: string; title?: string }) {
  const asked = query?.requestedAt ? query : null;
  return (
    <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="full-access" className="no-print full-access">
      <h2 id="full-access" style={h2}>
        {title}
      </h2>
      <ul className="full-access__perks">
        {PERKS.map((perk) => (
          <li key={perk}>
            <Check />
            {perk}
          </li>
        ))}
      </ul>
      {asked ? (
        <RequestStatus query={asked} />
      ) : (
        <form action={requestFullAccess}>
          <input type="hidden" name="from" value={from} />
          <Button type="submit">Get Full Access</Button>
        </form>
      )}
    </section>
  );
}
