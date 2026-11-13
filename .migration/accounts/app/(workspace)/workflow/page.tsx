import { auth } from "@/auth";
import { STAFF_DOMAIN, isStaff } from "@/lib/access";
import { configured } from "@/lib/db";
import { listCards } from "@/lib/workflow/cards";
import { Board } from "./Board";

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

  const { cards, hiddenDone } = await listCards();
  return <Board cards={cards} hiddenDone={hiddenDone} />;
}
