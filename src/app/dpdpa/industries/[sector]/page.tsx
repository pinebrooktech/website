import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd, faqLd } from "../../../../lib/dpdpa";
import { getSector, sectors } from "../../../../components/dpdpa/sectors";
import { Band, Faq, FormBand, JsonLd, Page, card, h3, linkCls, serif, wrap } from "../../../../components/dpdpa/ui";

// The site is a static export, so every sector page is generated at build time.
export const dynamicParams = false;
export function generateStaticParams() {
  return sectors.map((s) => ({ sector: s.slug }));
}

type Props = { params: Promise<{ sector: string }> };

export async function generateMetadata({ params }: Props) {
  const { sector } = await params;
  const s = getSector(sector);
  if (!s) return {};
  return dpdpaMetadata({
    title: `DPDPA for ${s.em}`,
    description: s.lede,
    path: `/dpdpa/industries/${s.slug}`,
    index: s.indexed,
  });
}

const stageLinks = [
  { n: "1", t: "Consulting", href: "/dpdpa/services/consulting", label: "See consulting" },
  { n: "2", t: "Implementation", href: "/dpdpa/services/implementation", label: "See implementation" },
  { n: "3", t: "Governance", href: "/dpdpa/services/governance", label: "See governance" },
];

export default async function SectorPage({ params }: Props) {
  const { sector } = await params;
  const s = getSector(sector);
  if (!s) notFound();
  const path = `/dpdpa/industries/${s.slug}`;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "DPDPA", path: "/dpdpa" },
            { name: "Industries", path: "/dpdpa/industries" },
            { name: s.name, path },
          ]),
          faqLd(s.faqs),
        ]}
      />
      <Page>
        <section className="px-6 md:px-12 pt-40 md:pt-48 pb-16 md:pb-24">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-12`}>
            <div className="flex-[1_1_440px] min-w-0 flex flex-col gap-8">
              <h1 className="m-0 font-display font-medium text-[44px] sm:text-[56px] lg:text-[72px] leading-[1.04] tracking-[-0.025em]">
                {s.title} <em className={`${serif} text-[#0066D6]`}>{s.em}</em>
              </h1>
              <p className="m-0 max-w-[560px] text-xl leading-normal text-[#374662]">{s.lede}</p>
            </div>
            <div className="flex-[1_1_380px] max-w-[480px] bg-[#0b1326] rounded-[28px] p-7 flex flex-col gap-5">
              <h2 className="m-0 font-display font-medium text-[28px] text-white">Customer journey</h2>
              <ol className="list-none m-0 p-0 flex flex-col gap-3">
                {s.journey.map((j, i) => (
                  <li
                    key={j.t}
                    className={`flex items-center justify-between gap-4 px-5 py-4 rounded-xl border text-xl text-white ${i === s.journey.length - 1 ? "border-[#4fc3f0]" : "border-[#26304d]"}`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#c4cfe2] tabular-nums">{i + 1}</span>
                      {j.t}
                    </span>
                    <span className="font-mono text-[11px] tracking-wider text-[#4fc3f0]">{j.tag}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <Band tone="alt">
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px]">Where {s.name} gets hard</h2>
          <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {s.hard.map((h) => (
              <li key={h.t} className={`${card} p-6 flex flex-col gap-3`}>
                <h3 className="m-0 font-display text-[26px] font-medium leading-[1.1]">{h.t}</h3>
                <p className="m-0 text-base text-[#374662]">{h.d}</p>
              </li>
            ))}
          </ul>
        </Band>

        <Band>
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px]">How the three stages apply</h2>
          <ol className="list-none m-0 p-0 grid grid-cols-1 md:grid-cols-3 border-t-2 border-[#0b1326]">
            {stageLinks.map((st, i) => (
              <li key={st.t} className="py-8 md:px-8 first:md:pl-0 last:md:pr-0 md:border-l border-[#d9e2f1] first:md:border-l-0 flex flex-col gap-3">
                <div className="font-display text-[56px] leading-none text-[#0066D6]" aria-hidden="true">{st.n}</div>
                <h3 className={h3}>{st.t}</h3>
                <p className="m-0 text-base text-[#374662]">{s.stages[i]}</p>
                <Link href={st.href} className={`${linkCls} inline-flex items-center gap-1.5 text-base`}>
                  {st.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </Band>

        <Faq title={`${s.name} questions`} items={s.faqs} />

        <FormBand
          lead="Get the"
          em={s.checklist}
          note={s.checklistLine}
          id={`sector-${s.slug}`}
          topic={`dpdpa-checklist-${s.slug}`}
          button={`Get the ${s.checklist}`}
          purpose="send this checklist"
          full
          sector={s.name}
        />
      </Page>
    </>
  );
}
