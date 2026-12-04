import { Denied } from "@/components/app/Page";
import { pageAccess } from "@/lib/session";
import { can } from "@/lib/access";
import { countArchivedCards, listCardRows } from "@/lib/workflow/cards";
import { realtimeUrl, sealCards } from "@/lib/workflow/live";
import { doneCutoff, toCard } from "@/lib/workflow/rows";
import { DONE_WINDOW_DAYS } from "@/lib/workflow/types";
import { Board } from "./Board";
import { LiveBoard } from "./LiveBoard";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Delivery workflow" };
export const dynamic = "force-dynamic";

export default async function WorkflowPage() {
  const { user, allowed } = await pageAccess("workflow", appPath("/workflow"));
  if (!allowed) return <Denied title="Delivery" accent="workflow." />;
  const email = user!.email;
  const cutoff = doneCutoff(DONE_WINDOW_DAYS);

  const [archived, { rows, hiddenDone }, sealedQuery] = await Promise.all([
    countArchivedCards(),
    listCardRows(cutoff),
    realtimeUrl
      ?
        sealCards(cutoff).catch((error: unknown) => {
          console.error("Could not seal the live board query", error);
          return null;
        })
      : null,
  ]);
  const access = { canDelete: can(user!.role, "delete"), archived };

  if (!realtimeUrl || !sealedQuery) return <Board cards={rows.map(toCard)} hiddenDone={hiddenDone} access={access} />;
  return (
    <LiveBoard
      url={realtimeUrl}
      sealedQuery={sealedQuery}
      initialRows={rows}
      hiddenDone={hiddenDone}
      cutoff={cutoff.toISOString()}
      email={email}
      access={access}
    />
  );
}
