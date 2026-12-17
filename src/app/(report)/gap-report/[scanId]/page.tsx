import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGapReport } from "@/lib/dpdpa/client";
import { BRAND, NO_SCORE, assessmentDate, reportId } from "@/lib/dpdpa/report-copy";

export const metadata: Metadata = { title: "Gap report", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const CALLER = { email: "customer-report", admin: false };

export default async function GapReportPage({ params }: { params: Promise<{ scanId: string }> }) {
  const { scanId } = await params;
  const view = await getGapReport(CALLER, scanId).catch(() => notFound());
  const [covered, total] = view.coverage;

  return (
    <main id="main" className="mx-auto flex max-w-[760px] flex-col gap-8 bg-background px-6 py-10 text-[14px] leading-relaxed text-foreground">
      <header className="flex flex-col gap-1 border-b pb-4">
        <p className="font-bold">{BRAND.company}</p>
        <p>{BRAND.tagline}</p>
        <p className="text-muted-foreground">
          {reportId(scanId)} · {assessmentDate(scanId, view.scanned_at)}
        </p>
      </header>

      <section className="flex flex-col gap-2">
        <h1 className="text-xl font-bold">{view.site}</h1>
        <p>{view.assessed && view.overall_score !== null ? `${BRAND.scoreName}: ${view.overall_score}/100, ${view.band}.` : NO_SCORE}</p>
        <p className="text-muted-foreground">
          Requirements evaluated: {covered} of {total}.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-bold">Gaps to fix first</h2>
        {view.top_gaps.length === 0 ? <p>No gaps were found in the requirements we could evaluate.</p> : null}
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          {view.top_gaps.map((gap) => (
            <li key={gap.control_id}>
              {gap.title}
              <span className="text-muted-foreground"> ({gap.severity} priority)</span>
            </li>
          ))}
        </ol>
        {view.more_gaps > 0 ? <p className="text-muted-foreground">{view.more_gaps} more gaps are in the full report.</p> : null}
        {view.to_confirm > 0 ? <p className="text-muted-foreground">{view.to_confirm} items could not be confirmed from the website alone.</p> : null}
      </section>

      <footer className="border-t pt-4 text-muted-foreground">
        <p>
          This gap report is a readiness check of the public website. It is not a certificate of compliance, and it does not decide whether the
          website meets the DPDP Act, 2023.
        </p>
      </footer>
    </main>
  );
}
