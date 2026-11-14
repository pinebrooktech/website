import { can } from "@/lib/access";
import { AUDIT_PAGE, readAudit, record, type AuditEntry } from "@/lib/audit";
import { actorOf, currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const MAX_ROWS = 20_000;

const cell = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);
  // A leading = + - @ would run as a formula in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** The audit log, filtered like the page, as CSV. Admins only, and the download itself is logged. */
export async function GET(request: Request) {
  const user = await currentUser();
  if (!user || user.blocked || !can(user.role, "audit")) {
    await record(actorOf(user), "access.denied", "/api/audit/export", { kind: "export" });
    return new Response("Not allowed", { status: 403 });
  }
  const params = new URL(request.url).searchParams;
  const filter = { group: params.get("group") ?? "", actor: (params.get("q") ?? "").trim().slice(0, 120) };

  const rows: AuditEntry[] = [];
  let before: number | undefined;
  while (rows.length < MAX_ROWS) {
    const page = await readAudit({ ...filter, before });
    rows.push(...page.entries);
    if (!page.more || page.entries.length < AUDIT_PAGE) break;
    before = page.entries.at(-1)!.id;
  }
  await record(actorOf(user), "access.audit_exported", null, { rows: rows.length, ...filter });

  const lines = [
    ["id", "at", "actor_email", "actor_role", "action", "target", "detail", "ip"].join(","),
    ...rows.map((entry) =>
      [entry.id, entry.at.toISOString(), entry.actorEmail, entry.actorRole, entry.action, entry.target, JSON.stringify(entry.detail), entry.ip]
        .map(cell)
        .join(","),
    ),
  ];
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="audit-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
