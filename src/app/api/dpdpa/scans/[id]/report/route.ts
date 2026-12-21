import { record } from "@/lib/audit";
import { ScannerError, getScan } from "@/lib/dpdpa/client";
import { scanAccess } from "@/lib/dpdpa/route";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await scanAccess(`/api/dpdpa/scans/${id}/report`, id);
  if (access instanceof Response) return access;
  if (access.viewer.tier !== "team") {
    await record({ email: access.viewer.email, role: access.viewer.role }, "access.denied", `/api/dpdpa/scans/${id}/report`, { kind: "download", permission: "dpdpa.all" });
    return new Response("Not allowed", { status: 403 });
  }
  try {
    const view = await getScan(access.viewer.caller, id);
    await record({ email: access.viewer.email, role: access.viewer.role }, "dpdpa.report_downloaded", id, { site: view.site, format: "json" });
    const name = `dpdpa-${view.site.replace(/[^a-z0-9.-]/gi, "_")}-${view.report.scanned_at.slice(0, 10)}.json`;
    return new Response(JSON.stringify(view, null, 2), {
      headers: { "content-type": "application/json", "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store" },
    });
  } catch (error) {
    if (error instanceof ScannerError) return new Response(error.message, { status: error.status === 404 ? 404 : 502 });
    throw error;
  }
}
