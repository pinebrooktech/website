import { ArrowRight } from "lucide-react";
import { appPath } from "@/lib/paths";
import { Button, Card, Chip, GlassPanel, SectionHeading } from "../ui";
import { Band, CtaBand, Page, body, lede, ruleTop, wrap } from "./ui";

/*
  The /dpdpa hub. Readiness is the one primary action in the hero and in the closing band (PLAN.md 4.4); the body call to action is the scan.
  Colours and radii come from the tokens through the theme bridge, so nothing here is a literal.
*/

const lifecycle = [
  { t: "Collect", d: "Tell people what you take, and why." },
  { t: "Use", d: "Only for the purpose they agreed to." },
  { t: "Store", d: "Secured, with a clear retention limit." },
  { t: "Share", d: "Vendors and partners, under contract." },
  { t: "Delete", d: "On schedule, or when someone asks." },
];

const asks = [
  { t: "Consent, in most cases", d: "Clear notice and a real choice before you collect. The Act allows some uses without consent." },
  { t: "Rights requests", d: "People can ask to see, correct or erase their data, raise a complaint, and nominate someone to act for them." },
  { t: "Security safeguards", d: "Reasonable controls that protect data from breaches." },
  { t: "Breach notice", d: "Tell the Data Protection Board and affected people if data is exposed." },
];

const stages = [
  { n: "1", t: "Consulting", s: "Know where you stand", items: ["Data mapping and gap assessment", "Notice and consent audit", "Vendor risk baseline"] },
  { n: "2", t: "Implementation", s: "Fix it, safely", items: ["Consent flows in your product", "Rights requests and deletion", "Retention and access controls"] },
  { n: "3", t: "Governance", s: "Keep it working", items: ["DPO support and periodic reviews", "Breach response runbooks", "Ongoing vendor monitoring"] },
];

export function DpdpaHub() {
  return (
    <Page>
      {/* HERO */}
      <section className="px-(--band-x) pt-40 md:pt-48 pb-16 md:pb-[72px]">
        <div className={`${wrap} flex flex-col gap-10`}>
          <SectionHeading as="h1" title="DPDPA, built into" accent="how you handle data." className="max-w-5xl" />
          <div className="flex flex-wrap items-end justify-between gap-10">
            <p className="m-0 flex-[1_1_480px] max-w-[620px] text-xl md:text-[22px] leading-normal text-text-muted">
              We map your data, build the controls, and keep them working, for every sector and every size of organisation.
            </p>
            <Button href="/dpdpa/readiness" size="lg">
              Start the Readiness Check <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* LIFECYCLE STRIP */}
      <section className="px-(--band-x) pb-20 md:pb-28">
        <GlassPanel className={`${wrap} flex flex-col gap-10`}>
          <SectionHeading as="h2" size="sub" title="The lifecycle of" accent="personal data." />
          <ol className="list-none m-0 p-0 flex flex-wrap gap-8">
            {lifecycle.map((s, i) => (
              <li key={s.t} className="flex-[1_1_160px] min-w-0 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 shrink-0 border-2 border-primary rounded-full flex items-center justify-center font-mono text-base text-accent-text tabular-nums">
                    {i + 1}
                  </div>
                  {i < lifecycle.length - 1 && <div className="flex-auto h-0.5 bg-rule" aria-hidden="true"></div>}
                </div>
                <div className="font-display text-[32px] font-medium text-ink leading-[1.1]">{s.t}</div>
                <div className={body}>{s.d}</div>
              </li>
            ))}
          </ol>
        </GlassPanel>
      </section>

      {/* WHAT THE DPDPA ASKS */}
      <section className="px-(--band-x) pb-20 md:pb-28">
        <div className={`${wrap} flex flex-wrap gap-12 lg:gap-[72px]`}>
          <div className="flex-[1_1_380px] min-w-0 flex flex-col gap-6">
            <SectionHeading as="h2" title="What the DPDPA asks" accent="of you." />
            <p className={lede}>
              The Digital Personal Data Protection Act, 2023 sets rules for how organisations in India collect, use, store and share personal data. It gives people rights over their data and gives organisations duties: ask clearly, use data only for the stated purpose, protect it, and delete it when it is no longer needed.
            </p>
          </div>
          <ol className={`list-none m-0 p-0 flex-[1_1_520px] min-w-0 flex flex-col ${ruleTop}`}>
            {asks.map((a, i) => (
              <li key={a.t} className="flex items-baseline gap-6 py-7 border-b border-rule">
                <div className="font-mono text-base text-accent-text w-8 shrink-0 tabular-nums">{String(i + 1).padStart(2, "0")}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="m-0 font-display text-[28px] md:text-[34px] font-medium leading-[1.1] text-ink">{a.t}</h3>
                  <p className="m-0 mt-1.5 text-[17px] text-text-muted">{a.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FIND YOUR PATH */}
      <Band tone="alt">
        <SectionHeading as="h2" title="Start from" accent="where you are." lead="Pick your sector, your size, or your role. Each path ends at the same three services." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card padding="lg" className="flex flex-col gap-6">
            <SectionHeading as="h3" title="By sector" />
            <div className="flex flex-wrap gap-2.5">
              {[
                ["Healthcare", "healthcare"],
                ["BFSI", "bfsi"],
                ["EdTech", "edtech"],
                ["E-commerce", "ecommerce"],
                ["SaaS and IT", "saas"],
              ].map(([label, slug]) => (
                <Chip key={slug} href={`/dpdpa/industries/${slug}`}>{label}</Chip>
              ))}
              <Chip href="/dpdpa/industries">More</Chip>
            </div>
            <p className="m-0 text-[17px] text-text-muted">The same Act lands differently in a hospital and a bank. See what changes for yours.</p>
          </Card>

          <Card padding="lg" className="flex flex-col gap-6">
            <SectionHeading as="h3" title="By organisation" />
            <div className="flex items-end gap-3 h-28" aria-hidden="true">
              <div className="flex-1 h-9 rounded-lg bg-slate-300"></div>
              <div className="flex-1 h-[72px] rounded-lg bg-slate-400"></div>
              <div className="flex-1 h-28 rounded-lg bg-primary"></div>
            </div>
            <div className="flex gap-3 text-sm text-text-muted font-medium -mt-3">
              <span className="flex-1">Startups and MSMEs</span>
              <span className="flex-1">Mid-market</span>
              <span className="flex-1">Enterprises</span>
            </div>
            <p className="m-0 text-[17px] text-text-muted">What applies to you depends on your size and on how much data you hold.</p>
            <Button href="/dpdpa/organisations" variant="ghost" className="self-start">
              For organisations <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Card>

          <Card padding="lg" className="flex flex-col gap-6">
            <SectionHeading as="h3" title="By role" />
            <div className="flex flex-wrap gap-2.5">
              {[
                ["DPO and privacy", "dpo"],
                ["Legal", "legal"],
                ["IT and security", "it"],
                ["Product", "product"],
              ].map(([label, key]) => (
                <Chip key={key} href={`/dpdpa/professionals?role=${key}`}>{label}</Chip>
              ))}
            </div>
            <p className="m-0 text-[17px] text-text-muted">Guides for the people who carry the work, with a checklist for day one.</p>
          </Card>
        </div>
      </Band>

      {/* THREE STAGES */}
      <Band>
        <SectionHeading as="h2" title="Three stages," accent="one thread." lead="We don't stop at a report. We map your data, build the controls, then keep them working." />
        <ol className={`list-none m-0 p-0 flex flex-col ${ruleTop}`}>
          {stages.map((s) => (
            <li key={s.t} className="flex flex-wrap items-baseline gap-x-12 gap-y-6 py-10 border-b border-rule">
              <div className="font-display text-[72px] md:text-[96px] leading-[0.9] font-normal text-accent-text w-[88px] tabular-nums" aria-hidden="true">{s.n}</div>
              <div className="flex-[1_1_260px] min-w-0">
                <h3 className="m-0 font-display text-[36px] md:text-[44px] font-medium leading-[1.05] text-ink">{s.t}</h3>
                <div className="text-lg text-link mt-1.5 font-medium">{s.s}</div>
              </div>
              <ul className="flex-[1_1_280px] min-w-0 m-0 pl-5 list-disc text-[17px] text-text-muted flex flex-col gap-2">
                {s.items.map((it) => <li key={it}>{it}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </Band>

      {/* SCAN */}
      <Band tone="alt" id="scan">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <SectionHeading
            as="h2"
            title="Scan your"
            accent="website."
            lead="Run a DPDPA scan of your website and see what it collects. Your first 3 scans are free, and you sign in to start."
            className="flex-[1_1_480px]"
          />
          <Button href={appPath("/dpdpa/new")} variant="secondary" size="lg">
            Scan Your Website <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Button>
        </div>
      </Band>

      {/* CTA BAND */}
      <CtaBand lead="See where you stand in" em="a minute" label="Start the Readiness Check" href="/dpdpa/readiness" primary />
    </Page>
  );
}
