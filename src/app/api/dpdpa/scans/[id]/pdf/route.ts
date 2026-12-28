import { record } from "@/lib/audit";
import { ScannerError, getScan, getTrackers, listScans } from "@/lib/dpdpa/client";
import { fontCss, htmlToPdf } from "@/lib/dpdpa/pdf";
import { contactDetails, reportId } from "@/lib/dpdpa/report-copy";
import { reportHtml, type Edition } from "@/lib/dpdpa/report-html";
import { scanAccess } from "@/lib/dpdpa/route";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NAMES: Record<Edition, string> = { gap: "DPDPA-Compliance-Gap-Report", flyer: "DPDPA-Gap-Flyer", full: "DPDPA-Compliance-Gap-Assessment-Report" };

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asked = new URL(request.url).searchParams.get("report");
  const report: Edition = asked === "gap" || asked === "flyer" ? asked : "full";
  const path = `/api/dpdpa/scans/${id}/pdf`;
  const access = await scanAccess(path, id, true);
  if (access instanceof Response) return access;
  const who = { email: access.viewer.email, role: access.viewer.role };
  if ((report === "full" && !access.viewer.fullReport) || (report === "flyer" && access.viewer.tier !== "team")) {
    await record(who, "access.denied", path);
    return new Response("Not allowed", { status: 403 });
  }
  try {
    const { caller } = access.viewer;
    const view = await getScan(caller, id);
    const [grid, history] = await Promise.all([
      getTrackers(caller, id).catch(() => null),
      report === "full"
        ? listScans(caller, { site: view.site, limit: 50 })
            .then((page) => page.items)
            .catch(() => [])
        : [],
    ]);
    const html = reportHtml(
      { view, grid, history, now: new Date(), fontCss: await fontCss(), contact: contactDetails() },
      report,
    );
    const pdf = await htmlToPdf(html);
    await record(who, "dpdpa.report_downloaded", id, { format: "pdf", report });
    const site = view.site.replace(/[^a-zA-Z0-9.-]/g, "");
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${NAMES[report]}-${site}-${reportId(view.report.scan_id)}.pdf"`,
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof ScannerError) return new Response(error.status === 404 ? "There is no report with that id." : error.message, { status: error.status === 404 ? 404 : 503 });
    console.error("Report PDF not made", error);
    return new Response("The report PDF could not be made just now. Try again in a minute.", { status: 502 });
  }
}
