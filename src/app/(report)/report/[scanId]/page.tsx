import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerReport } from "@/components/customer-report/customer-report";
import { getScan, getTrackers, listScans } from "@/lib/dpdpa/client";
import { BRAND, contactDetails, reportId } from "@/lib/dpdpa/report-copy";
import { LOGO_96_PNG_BASE64 } from "@/lib/dpdpa/brand-mark";
import { verifyReportToken } from "@/lib/dpdpa/report-token";
export const metadata: Metadata = { title: "Assessment report", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const CALLER = { email: "customer-report", admin: false };
export default async function ReportPage({ params, searchParams, }: {
    params: Promise<{
        scanId: string;
    }>;
    searchParams: Promise<{
        t?: string;
    }>;
}) {
    const { scanId } = await params;
    const { t } = await searchParams;
    if (!verifyReportToken(t, scanId))
        notFound();
    const view = await getScan(CALLER, scanId);
    const [grid, history] = await Promise.all([
        getTrackers(CALLER, scanId).catch(() => null),
        listScans(CALLER, { site: view.site, limit: 50 })
            .then((page) => page.items)
            .catch(() => []),
    ]);
    return (<main id="main" className="flex-1 bg-background">
      <PageMargins site={view.site} id={reportId(scanId)}/>
      <CustomerReport view={view} grid={grid} history={history} contact={contactDetails()}/>
    </main>);
}
export function headerLockupSvg(): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="30" viewBox="0 0 190 30">
<image href="data:image/png;base64,${LOGO_96_PNG_BASE64}" x="0" y="1" width="28" height="28"/>
<text x="35" y="11.5" font-family="Arial, Helvetica, sans-serif" font-size="6.6" letter-spacing="0.7" fill="#5b6472">${BRAND.tagline.toUpperCase()}</text>
<text x="35" y="24.5" font-family="Arial, Helvetica, sans-serif" font-size="11.5" font-weight="700" fill="#1f2937">${BRAND.company}</text>
</svg>`;
}
function PageMargins({ site, id }: {
    site: string;
    id: string;
}) {
    const safe = (v: string) => v.replace(/[^a-zA-Z0-9.-]/g, "");
    const box = "font: 8pt Arial, Helvetica, sans-serif; color: #555;";
    const lockup = Buffer.from(headerLockupSvg()).toString("base64");
    const css = `@media print {
  @page {
    size: A4;
    margin: 21mm 14mm 18mm;
    @top-left {
      content: url("data:image/svg+xml;base64,${lockup}");
      vertical-align: bottom;
      padding-bottom: 3mm;
    }
    @top-center { content: ""; }
    @top-right { content: "Report ID: ${safe(id)}"; vertical-align: bottom; padding-bottom: 4mm; ${box} }
    @bottom-left {
      content: "${BRAND.company} · DPDPA Compliance Gap Assessment: ${safe(site)} · Confidential";
      ${box}
    }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); ${box} }
  }
}`;
    return (<>
      <style>{css}</style>
      
      
      <img src={`data:image/svg+xml;base64,${lockup}`} alt="" aria-hidden width={1} height={1} className="pointer-events-none fixed -left-[9999px] size-px"/>
    </>);
}
