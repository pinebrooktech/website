import Link from "next/link";
import { Button } from "@/components/app/Button";
import { Denied, Flash, Page } from "@/components/app/Page";
import { card, h2, muted } from "@/components/app/parts";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { can } from "@/lib/access";
import { listArchivedCards } from "@/lib/workflow/cards";
import { COLUMNS, type Column } from "@/lib/workflow/types";
import { pageAccess } from "@/lib/session";
import { deleteCard, restoreCard } from "../actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Archived cards" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const day = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric" });
const COLUMN_NAME = Object.fromEntries(COLUMNS.map((column) => [column.key, column.name])) as Record<Column, string>;

export default async function ArchivedCardsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("workflow", appPath("/workflow/archived"));
  if (!allowed) return <Denied title="Archived" accent="cards." />;
  const [{ saved, error }, cards] = await Promise.all([searchParams, listArchivedCards()]);
  const canDelete = can(user!.role, "delete");

  return (
    <Page
      title="Archived"
      accent="cards."
      lead={`Cards taken off the board. Restoring puts a card back in the column it left.${canDelete ? " Deleting removes it for good." : " Only admins can delete."}`}
      actions={<Link href={appPath("/workflow")} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>Back to Board</Link>}
    >
      <Flash saved={saved} error={error} />
      <section style={card} aria-labelledby="archived">
        <h2 id="archived" style={h2}>
          {cards.length} archived {cards.length === 1 ? "card" : "cards"}
        </h2>
        {cards.length === 0 ? (
          <p style={{ margin: 0, ...muted }}>Nothing is archived.</p>
        ) : (
          <div className="table-wrap">
            <table className="table table--stack">
              <thead>
                <tr>
                  <th>Card</th>
                  <th>Was in</th>
                  <th>Archived</th>
                  <th>
                    <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {cards.map((entry) => (
                  <tr key={entry.id} data-card={entry.id}>
                    <td data-label="Card">
                      <div style={{ font: "400 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>{entry.id}</div>
                      <div style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{entry.title}</div>
                    </td>
                    <td data-label="Was in">{COLUMN_NAME[entry.col]}</td>
                    <td data-label="Archived">
                      {day.format(entry.archivedAt)}
                      {entry.archivedBy ? <div style={muted}>{entry.archivedBy}</div> : null}
                    </td>
                    <td>
                      <div className="inline-form">
                        <form action={restoreCard}>
                          <input type="hidden" name="id" value={entry.id} />
                          <Button type="submit" variant="outline">
                            Restore
                          </Button>
                        </form>
                        {canDelete ? (
                          <form action={deleteCard}>
                            <input type="hidden" name="id" value={entry.id} />
                            <ConfirmButton message={`Delete ${entry.id} “${entry.title}” for good? This cannot be undone.`}>Delete</ConfirmButton>
                          </form>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Page>
  );
}
