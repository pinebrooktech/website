import { auth } from "@/auth";
import { STAFF_DOMAIN, isStaff } from "@/lib/access";
import { configured } from "@/lib/db";
import { listCardRows } from "@/lib/workflow/cards";
import { realtimeUrl, sealCards } from "@/lib/workflow/live";
import { doneCutoff, toCard } from "@/lib/workflow/rows";
import { DONE_WINDOW_DAYS } from "@/lib/workflow/types";
import { Board } from "./Board";
import { LiveBoard } from "./LiveBoard";

export const metadata = { title: "Delivery workflow" };
export const dynamic = "force-dynamic";

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <main className="wf" data-theme="light">
      <h1 style={{ margin: 0, font: "var(--text-h3)", color: "var(--ink)" }}>
        Delivery <span style={{ color: "var(--accent-text)" }}>workflow.</span>
      </h1>
      <p style={{ margin: 0, font: "var(--text-body)", color: "var(--text-muted)", maxWidth: "40rem" }}>{children}</p>
    </main>
  );
}

export default async function WorkflowPage() {
  const email = (await auth())?.user?.email;
  if (!isStaff(email)) return <Notice>The delivery workflow is open to {STAFF_DOMAIN} accounts only.</Notice>;
  if (!configured) return <Notice>No database is connected. Set DATABASE_URL to a Neon Postgres connection string.</Notice>;

  const cutoff = doneCutoff(DONE_WINDOW_DAYS);
  if (!realtimeUrl) {
    const { rows, hiddenDone } = await listCardRows(cutoff);
    return <Board cards={rows.map(toCard)} hiddenDone={hiddenDone} />;
  }

  // Read and seal the same query, so the board renders at once and the subscription carries on from there.
  const [{ rows, hiddenDone }, sealedQuery] = await Promise.all([
    listCardRows(cutoff),
    // A bad NEON_REALTIME_SECRET must not take the board down: it falls back to polling.
    sealCards(cutoff).catch((error: unknown) => {
      console.error("Could not seal the live board query", error);
      return null;
    }),
  ]);
  if (!sealedQuery) return <Board cards={rows.map(toCard)} hiddenDone={hiddenDone} />;
  return (
    <LiveBoard
      url={realtimeUrl}
      sealedQuery={sealedQuery}
      initialRows={rows}
      hiddenDone={hiddenDone}
      cutoff={cutoff.toISOString()}
      email={email!}
    />
  );
}
