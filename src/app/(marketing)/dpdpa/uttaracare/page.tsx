import type { ReactNode } from "react";
import { Check, CircleAlert, Minus } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd } from "@/lib/seo/dpdpa";
import { Band, Card, CtaBand, JsonLd, Page, SectionHeading, body, wrap } from "@/components/dpdpa/ui";
import { ReportCompare } from "@/components/dpdpa/ReportCompare";
import { ReportSummary } from "@/components/dpdpa/ReportSummary";
import {
  ASSESSED_LABEL,
  FIXED,
  NEW_SITE,
  NO_LONGER_APPLY,
  OLD_SITE,
  REQUIREMENTS,
  RESULT_LABEL,
  STILL_OPEN,
  TO_DISCUSS,
  type Requirement,
} from "@/lib/dpdpa/uttaracare-reports";

const path = "/dpdpa/uttaracare";
const title = "Uttara Care Hospital DPDPA scan: old and new website";
const description =
  "Uttara Care Hospital's old website scored 27 out of 100 in a DPDPA scan and its new website scored 91. Drag to compare the two reports.";

export const metadata = dpdpaMetadata({ title, description, path });

const changed = REQUIREMENTS.filter((requirement) => requirement.old !== requirement.now).length;

const list = "list-none m-0 p-0 flex flex-col gap-3 text-base";
const row = "flex items-start gap-3";

function Items({ items, icon, tone }: { items: Requirement[]; icon: ReactNode; tone: string }) {
  return (
    <ul className={list}>
      {items.map((item) => (
        <li key={item.name} className={row}>
          <span className={`mt-0.5 shrink-0 ${tone}`} aria-hidden="true">
            {icon}
          </span>
          <span>{item.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function UttaraCare() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Uttara Care Hospital scan", path }])} />
      <Page>
        <section className="px-(--band-x) pt-28 md:pt-32 pb-10 md:pb-14 min-h-svh flex flex-col">
          <div className={`${wrap} w-full flex flex-1 flex-col gap-5`}>
            <SectionHeading as="h1" size="section" title="Uttara Care Hospital’s website," accent="old and new." />
            <p className="m-0 text-base text-text-muted">
              Two DPDPA scans of the public website, taken on {ASSESSED_LABEL}. Drag the handle to compare them.
            </p>
            <ReportCompare
              label="Compare the old and new website reports"
              old={<ReportSummary snapshot={OLD_SITE} />}
              now={<ReportSummary snapshot={NEW_SITE} />}
            />
            <p className="m-0 text-sm text-text-muted">
              A readiness view of what a visitor can see on the public website. It is not legal advice or a certification of compliance.
            </p>
          </div>
        </section>

        <Band tone="alt">
          <SectionHeading as="h2" title="What changed," accent="and why the score rose." />
          <p className={`${body} max-w-3xl`}>
            {changed} of the {REQUIREMENTS.length} requirements changed result. {FIXED.length} were fixed. {NO_LONGER_APPLY.length} cookie-consent
            requirements no longer apply, because the new website runs no tracking tools. They apply again as soon as analytics or advertising is added.
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="flex flex-col gap-5">
              <h3 className="m-0 font-display text-xl font-bold text-ink">Fixed ({FIXED.length})</h3>
              <Items items={FIXED} icon={<Check className="h-5 w-5" strokeWidth={2.25} />} tone="text-ok" />
            </Card>
            <Card className="flex flex-col gap-5">
              <h3 className="m-0 font-display text-xl font-bold text-ink">No longer apply ({NO_LONGER_APPLY.length})</h3>
              <Items items={NO_LONGER_APPLY} icon={<Minus className="h-5 w-5" strokeWidth={2.25} />} tone="text-text-muted" />
            </Card>
            <Card className="flex flex-col gap-5">
              <h3 className="m-0 font-display text-xl font-bold text-ink">Still open ({STILL_OPEN.length + TO_DISCUSS.length})</h3>
              <ul className={list}>
                {[...STILL_OPEN, ...TO_DISCUSS].map((item) => (
                  <li key={item.name} className={row}>
                    <span className="mt-0.5 shrink-0 text-warn" aria-hidden="true">
                      <CircleAlert className="h-5 w-5" strokeWidth={2.25} />
                    </span>
                    <span>
                      {item.name}
                      <span className="block text-sm text-text-muted">{RESULT_LABEL[item.now]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <p className="m-0 max-w-3xl text-sm text-text-muted">
            Prepared by PineBrook Technologies from information publicly visible on the website on {ASSESSED_LABEL}. The assessment was non-intrusive and
            reflects a point-in-time view. Scores are based on the requirements that could be assessed from the website, with high-priority requirements
            counting more.
          </p>
        </Band>

        <CtaBand lead="What would a scan find on" em="your website" tail="?" label="Start the Readiness Check" href="/dpdpa/readiness" />
      </Page>
    </>
  );
}
