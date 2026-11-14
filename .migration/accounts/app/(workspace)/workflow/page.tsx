import { Denied } from "@/components/Page";
import { pageAccess } from "@/lib/session";
import { listCardRows } from "@/lib/workflow/cards";
import { realtimeUrl, sealCards } from "@/lib/workflow/live";
import { doneCutoff, toCard } from "@/lib/workflow/rows";
import { DONE_WINDOW_DAYS } from "@/lib/workflow/types";
import { Board } from "./Board";
import { LiveBoard } from "./LiveBoard";

export const metadata = { title: "Delivery workflow" };
export const dynamic = "force-dynamic";

export default async function WorkflowPage() {
  const { user, allowed } = await pageAccess("workflow", "/workflow");
  if (!allowed) return <Denied title="Delivery" accent="workflow." />;
  const email = user!.email;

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
      email={email}
    />
  );
}
