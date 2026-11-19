import { record } from "@/lib/audit";
import { ScannerError, scanPdf } from "@/lib/dpdpa/client";
import { scanAccess } from "@/lib/dpdpa/route";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** The customer report PDF from the scanner, for the team, and for clients on scans in their own history. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await scanAccess(`/api/dpdpa/scans/${id}/pdf`, id);
  if (access instanceof Response) return access;
  try {
    const response = await scanPdf(access.viewer.caller, id);
    if (!response.ok) {
      const status = response.status === 404 ? 404 : 502;
      return new Response(status === 404 ? "There is no report with that id." : "The scanner could not make the PDF just now. Try again in a minute.", { status });
    }
    await record({ email: access.viewer.email, role: access.viewer.role }, "dpdpa.report_downloaded", id, { format: "pdf" });
    const headers = new Headers({ "content-type": "application/pdf", "cache-control": "private, no-store" });
    headers.set("content-disposition", response.headers.get("content-disposition") ?? `attachment; filename="dpdpa-report-${id}.pdf"`);
    return new Response(response.body, { headers });
  } catch (error) {
    if (error instanceof ScannerError) return new Response(error.message, { status: 503 });
    throw error;
  }
}
