import Link from "next/link";
import { ArrowRight } from "lucide-react";

/*
  DPDPA palette: the site's cool blue-slate family, with every neutral nudged a few
  points off the stock values. Brand ink #0b1326 and action blue #0066D6 stay as-is.

  page     #f8fafd   alt band #eaf0f9   card #ffffff
  rule     #d9e2f1   edge     #bfcee9   dashed #8697be
  text-2   #374662   link     #0a55ad   mid bar #7a9bd3
  on-dark  #ffffff   on-dark-2 #c4cfe2  accent on dark #4fc3f0
*/

const serif = "font-[family-name:var(--font-newsreader)] italic font-medium";
const h2 = "m-0 font-display font-medium text-[40px] md:text-[60px] leading-[1.04] tracking-[-0.02em] text-[#0b1326]";
const lede = "m-0 text-lg md:text-xl leading-relaxed text-[#374662]";
const wrap = "max-w-[1200px] mx-auto";
const ctaBtn =
  "inline-flex items-center gap-3 bg-[#0066D6] hover:bg-[#0a55ad] text-white text-lg font-semibold px-7 py-[18px] rounded-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066D6]";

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

const chip = "text-base font-medium px-4 py-2.5 rounded-full bg-[#ffffff] border border-[#bfcee9]";
const roleChip = "text-base font-medium px-4 py-3.5 rounded-xl bg-[#ffffff] border border-[#bfcee9]";

export function DpdpaHub() {
  return (
    <div className="bg-[#f8fafd] text-[#0b1326] text-lg leading-relaxed selection:bg-[#0b1326] selection:text-white">
      {/* HERO */}
      <section className="px-6 md:px-12 pt-40 md:pt-48 pb-16 md:pb-[72px]">
        <div className={`${wrap} flex flex-col gap-10`}>
          <h1 className="m-0 max-w-[1040px] font-display font-medium text-[48px] sm:text-[64px] lg:text-[96px] leading-none tracking-[-0.025em]">
            DPDPA, built into <br className="hidden sm:block" />
            <em className={`${serif} text-[#0066D6]`}>how you handle data</em>
          </h1>
          <div className="flex flex-wrap items-end justify-between gap-10">
            <p className="m-0 flex-[1_1_480px] max-w-[620px] text-xl md:text-[22px] leading-normal text-[#374662]">
              We map your data, build the controls, and keep them working, for every sector and every size of organisation.
            </p>
            <Link href="/dpdpa/readiness" className={ctaBtn}>
              Start quick readiness check <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* LIFECYCLE STRIP */}
      <section className="px-6 md:px-12 pb-20 md:pb-28">
        <div className={`${wrap} bg-[#0b1326] rounded-[28px] px-6 py-10 md:px-12 md:py-14 flex flex-col gap-10`}>
          <h2 className="m-0 font-display font-medium text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.02em] text-white">
            The lifecycle of <em className="font-[family-name:var(--font-newsreader)] italic font-medium text-[#4fc3f0]">personal data</em>
          </h2>
          <ol className="list-none m-0 p-0 flex flex-wrap gap-8">
            {lifecycle.map((s, i) => (
              <li key={s.t} className="flex-[1_1_160px] min-w-0 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 shrink-0 border-2 border-[#4fc3f0] rounded-full flex items-center justify-center font-mono text-base text-[#4fc3f0] tabular-nums">
                    {i + 1}
                  </div>
                  {i < lifecycle.length - 1 && <div className="flex-auto h-0.5 bg-[#4fc3f0]/40" aria-hidden="true"></div>}
                </div>
                <div className="font-display text-[32px] font-medium text-white leading-[1.1]">{s.t}</div>
                <div className="text-base text-[#c4cfe2]">{s.d}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* WHAT THE DPDPA ASKS */}
      <section className="px-6 md:px-12 pb-20 md:pb-28">
        <div className={`${wrap} flex flex-wrap gap-12 lg:gap-[72px]`}>
          <div className="flex-[1_1_380px] min-w-0 flex flex-col gap-6">
            <h2 className={h2}>What the DPDPA asks of you</h2>
            <p className={lede}>
              The Digital Personal Data Protection Act, 2023 sets rules for how organisations in India collect, use, store and share personal data. It gives people rights over their data and gives organisations duties: ask clearly, use data only for the stated purpose, protect it, and delete it when it is no longer needed.
            </p>
          </div>
          <ol className="list-none m-0 p-0 flex-[1_1_520px] min-w-0 flex flex-col border-t-2 border-[#0b1326]">
            {asks.map((a, i) => (
              <li key={a.t} className="flex items-baseline gap-6 py-7 border-b border-[#d9e2f1]">
                <div className="font-mono text-base text-[#0066D6] w-8 shrink-0 tabular-nums">{String(i + 1).padStart(2, "0")}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="m-0 font-display text-[28px] md:text-[34px] font-medium leading-[1.1]">{a.t}</h3>
                  <p className="m-0 mt-1.5 text-[17px] text-[#374662]">{a.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FIND YOUR PATH */}
      <section className="px-6 md:px-12 py-20 md:py-28 bg-[#eaf0f9]">
        <div className={`${wrap} flex flex-col gap-14`}>
          <div className="flex flex-col gap-4 max-w-[720px]">
            <h2 className={h2}>Start from where you are</h2>
            <p className={lede}>Pick your sector, your size, or your role. Each path ends at the same three services.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-0">
            <div className="lg:pr-10 lg:border-r border-[#bfcee9] flex flex-col gap-6">
              <h3 className="m-0 font-display text-[40px] font-medium leading-[1.05]">By sector</h3>
              <div className="flex flex-wrap gap-2.5">
                {[
                  ["Healthcare", "healthcare"],
                  ["BFSI", "bfsi"],
                  ["EdTech", "edtech"],
                  ["E-commerce", "ecommerce"],
                  ["SaaS and IT", "saas"],
                ].map(([label, slug]) => (
                  <Link key={slug} href={`/dpdpa/industries/${slug}`} className={chip}>{label}</Link>
                ))}
                <Link href="/dpdpa/industries" className="text-base font-medium px-4 py-2.5 rounded-full border border-dashed border-[#8697be] text-[#374662]">More</Link>
              </div>
              <p className="m-0 text-[17px] text-[#374662]">The same Act lands differently in a hospital and a bank. See what changes for yours.</p>
            </div>

            <div className="lg:px-10 lg:border-r border-[#bfcee9] flex flex-col gap-6">
              <h3 className="m-0 font-display text-[40px] font-medium leading-[1.05]"><Link href="/dpdpa/organisations">By organisation</Link></h3>
              <div className="flex items-end gap-3 h-28" aria-hidden="true">
                <div className="flex-1 h-9 rounded-lg bg-[#bfcee9]"></div>
                <div className="flex-1 h-[72px] rounded-lg bg-[#7a9bd3]"></div>
                <div className="flex-1 h-28 rounded-lg bg-[#0066D6]"></div>
              </div>
              <div className="flex gap-3 text-sm text-[#374662] font-medium -mt-3">
                <span className="flex-1">Startups and MSMEs</span>
                <span className="flex-1">Mid-market</span>
                <span className="flex-1">Enterprises</span>
              </div>
              <p className="m-0 text-[17px] text-[#374662]">What applies to you depends on your size and on how much data you hold.</p>
            </div>

            <div className="lg:pl-10 flex flex-col gap-6">
              <h3 className="m-0 font-display text-[40px] font-medium leading-[1.05]">By role</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  ["DPO and privacy", "dpo"],
                  ["Legal", "legal"],
                  ["IT and security", "it"],
                  ["Product", "product"],
                ].map(([label, key]) => (
                  <Link key={key} href={`/dpdpa/professionals?role=${key}`} className={roleChip}>{label}</Link>
                ))}
              </div>
              <p className="m-0 text-[17px] text-[#374662]">Guides for the people who carry the work, with a checklist for day one.</p>
            </div>
          </div>
        </div>
      </section>

      {/* THREE STAGES */}
      <section className="px-6 md:px-12 py-20 md:py-28">
        <div className={`${wrap} flex flex-col gap-12`}>
          <div className="flex flex-col gap-4 max-w-[720px]">
            <h2 className={h2}>Three stages, one thread</h2>
            <p className={lede}>We don&apos;t stop at a report. We map your data, build the controls, then keep them working.</p>
          </div>
          <ol className="list-none m-0 p-0 flex flex-col border-t-2 border-[#0b1326]">
            {stages.map((s) => (
              <li key={s.t} className="flex flex-wrap items-baseline gap-x-12 gap-y-6 py-10 border-b border-[#d9e2f1]">
                <div className="font-display text-[72px] md:text-[96px] leading-[0.9] font-normal text-[#0066D6] w-[88px] tabular-nums" aria-hidden="true">{s.n}</div>
                <div className="flex-[1_1_260px] min-w-0">
                  <h3 className="m-0 font-display text-[36px] md:text-[44px] font-medium leading-[1.05]">{s.t}</h3>
                  <div className="text-lg text-[#0a55ad] mt-1.5 font-medium">{s.s}</div>
                </div>
                <ul className="flex-[1_1_280px] min-w-0 m-0 pl-5 list-disc text-[17px] text-[#374662] flex flex-col gap-2">
                  {s.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="readiness" className="px-6 md:px-12 py-20 md:py-28 bg-[#eaf0f9] scroll-mt-24">
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-10`}>
          <div className="flex-[1_1_480px] flex flex-col gap-6 max-w-[760px]">
            <h2 className={h2}>Check your readiness.</h2>
            <p className={lede}>
              About 20 questions across ten areas of the Act. You get a score, a Red, Amber, Green view by area, your top gaps and a 90-day roadmap.
            </p>
          </div>
          <Link href="/dpdpa/readiness" className={ctaBtn}>
            Start the readiness assessment <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="px-6 md:px-12 py-20 md:py-24 bg-[#0b1326]">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-8`}>
          <h2 className="m-0 flex-[1_1_480px] font-display font-medium text-[40px] md:text-[60px] leading-[1.04] tracking-[-0.02em] text-white">
            See where you stand in <em className={`${serif} text-[#4fc3f0]`}>a minute</em>
          </h2>
          <Link href="/dpdpa/readiness" className={ctaBtn}>
            Start quick readiness check <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
