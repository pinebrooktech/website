import { record } from "@/lib/audit";
import { ScannerError, scanPdf } from "@/lib/dpdpa/client";
import { scanAccess } from "@/lib/dpdpa/route";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = new URL(request.url).searchParams.get("report") === "gap" ? "gap" : "full";
  const access = await scanAccess(`/api/dpdpa/scans/${id}/pdf`, id, report === "gap");
  if (access instanceof Response) return access;
  try {
    const response = await scanPdf(access.viewer.caller, id, report);
    if (!response.ok) {
      const status = response.status === 404 ? 404 : 502;
      return new Response(status === 404 ? "There is no report with that id." : "The scanner could not make the PDF just now. Try again in a minute.", { status });
    }
    await record({ email: access.viewer.email, role: access.viewer.role }, "dpdpa.report_downloaded", id, { format: "pdf", report });
    const headers = new Headers({ "content-type": "application/pdf", "cache-control": "private, no-store" });
    headers.set("content-disposition", response.headers.get("content-disposition") ?? `attachment; filename="dpdpa-report-${id}.pdf"`);
    return new Response(response.body, { headers });
  } catch (error) {
    if (error instanceof ScannerError) return new Response(error.message, { status: 503 });
    throw error;
  }
}
