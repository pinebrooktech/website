import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd, faqLd } from "@/lib/seo/dpdpa";
import { getSector, sectors } from "@/components/dpdpa/sectors";
import { Button, Card, GlassPanel } from "@/components/ui";
import { Band, Faq, FormBand, JsonLd, Page, SectionHeading, body, ruleTop, stop, wrap } from "@/components/dpdpa/ui";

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
        <section className="px-(--band-x) pt-40 md:pt-48 pb-16 md:pb-24">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-12`}>
            <div className="flex-[1_1_440px] min-w-0 flex flex-col gap-8">
              <SectionHeading as="h1" title={s.title} accent={stop(s.em)} />
              <p className="m-0 max-w-[560px] text-xl leading-normal text-text-muted">{s.lede}</p>
            </div>
            <GlassPanel padding="md" className="flex-[1_1_380px] max-w-[480px] flex flex-col gap-5">
              <SectionHeading as="h2" size="sub" title="Customer journey" />
              <ol className="list-none m-0 p-0 flex flex-col gap-3">
                {s.journey.map((j, i) => (
                  <li
                    key={j.t}
                    className={`flex items-center justify-between gap-4 px-5 py-4 rounded-xl border text-xl text-ink ${i === s.journey.length - 1 ? "border-primary" : "border-rule"}`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-text-muted tabular-nums">{i + 1}</span>
                      {j.t}
                    </span>
                    <span className="font-mono text-xs text-accent-text">{j.tag.charAt(0) + j.tag.slice(1).toLowerCase()}</span>
                  </li>
                ))}
              </ol>
            </GlassPanel>
          </div>
        </section>

        <Band tone="alt">
          <SectionHeading as="h2" title={`Where ${s.name}`} accent="gets hard." />
          <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {s.hard.map((h) => (
              <Card as="li" key={h.t} className="flex flex-col gap-3">
                <h3 className="m-0 font-display text-[26px] font-medium leading-[1.1] text-ink">{h.t}</h3>
                <p className={body}>{h.d}</p>
              </Card>
            ))}
          </ul>
        </Band>

        <Band>
          <SectionHeading as="h2" title="How the three stages" accent="apply." />
          <ol className={`list-none m-0 p-0 grid grid-cols-1 md:grid-cols-3 ${ruleTop}`}>
            {stageLinks.map((st, i) => (
              <li key={st.t} className="py-8 md:px-8 first:md:pl-0 last:md:pr-0 md:border-l border-rule first:md:border-l-0 flex flex-col gap-3">
                <div className="font-display text-[56px] leading-none text-accent-text" aria-hidden="true">{st.n}</div>
                <SectionHeading as="h3" size="sub" title={st.t} />
                <p className={body}>{s.stages[i]}</p>
                <Button href={st.href} variant="ghost" className="self-start">
                  {st.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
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
          button="Send Me the Checklist"
          purpose="send this checklist"
          full
          sector={s.name}
          after="readiness"
        />
      </Page>
    </>
  );
}
