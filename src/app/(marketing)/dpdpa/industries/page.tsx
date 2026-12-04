import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd } from "@/lib/seo/dpdpa";
import { dataKinds, sectors } from "@/components/dpdpa/sectors";
import { AskLink } from "@/components/dpdpa/Cta";
import { Button, Card } from "@/components/ui";
import { Band, CtaBand, Hero, HeroLede, JsonLd, Page, SectionHeading, body, th } from "@/components/dpdpa/ui";

const path = "/dpdpa/industries";
const title = "DPDPA, sector by sector";
const description =
  "The Act applies the same duties to every organisation. What changes by sector is the kind of data you hold, who you hold it about, and where it flows.";

export const metadata = dpdpaMetadata({ title, description, path });

export default function Industries() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Industries", path }])} />
      <Page>
        <Hero title="DPDPA," em="sector by sector">
          <HeroLede>The Act applies the same duties to every organisation. What changes by sector is the kind of data you hold, who you hold it about, and where it flows.</HeroLede>
        </Hero>

        <section className="px-(--band-x) pb-16 md:pb-24">
          <ul className="max-w-(--wrap) mx-auto list-none m-0 p-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sectors.map((s) => (
              <Card as="li" key={s.slug} padding="lg" className="flex flex-col justify-between gap-6 min-h-[220px]">
                <div className="flex flex-col gap-3">
                  <SectionHeading as="h2" size="sub" title={s.name} />
                  <p className={body}>{s.blurb}</p>
                </div>
                <Button href={`/dpdpa/industries/${s.slug}`} variant="ghost" className="self-start">
                  {s.linkLabel} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Card>
            ))}
            <Card as="li" padding="lg" className="flex flex-col justify-between gap-6 min-h-[220px]">
              <div className="flex flex-col gap-3">
                <SectionHeading as="h2" size="sub" title="Telecom, manufacturing, hospitality" />
              </div>
              <AskLink label="Get in Touch" topic="dpdpa-other-sector" />
            </Card>
          </ul>
        </section>

        <Band tone="alt">
          <SectionHeading as="h2" title="Data each sector" accent="commonly handles." lead="A starting view, not a rule. Your data map is what counts." />
          <div className="ui-scroll-region" tabIndex={0} role="region" aria-label="Kinds of personal data each sector commonly handles">
            <table className="w-full min-w-[640px] border-collapse text-base border-t-2 border-ink">
              <caption className="sr-only">Kinds of personal data each sector commonly handles</caption>
              <thead>
                <tr>
                  <td className="py-4"></td>
                  {dataKinds.map((k) => (
                    <th key={k.key} scope="col" className={`${th} text-center`}>
                      {k.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sectors.map((s) => (
                  <tr key={s.slug} className="border-t border-edge">
                    <th scope="row" className="py-5 text-left font-semibold">{s.tableLabel}</th>
                    {dataKinds.map((k) => {
                      const main = s.main.includes(k.key);
                      return (
                        <td key={k.key} className="py-5 text-center">
                          <span
                            aria-hidden="true"
                            className={`inline-block w-[18px] h-[18px] rounded-full ${main ? "bg-primary" : "border-[1.5px] border-slate-500"}`}
                          ></span>
                          <span className="sr-only">{main ? "Main concern" : "Often present"}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-6 text-sm text-text-muted">
            <span className="inline-flex items-center gap-2"><span className="w-[14px] h-[14px] rounded-full bg-primary" aria-hidden="true"></span>Main concern</span>
            <span className="inline-flex items-center gap-2"><span className="w-[14px] h-[14px] rounded-full border-[1.5px] border-slate-500" aria-hidden="true"></span>Often present</span>
          </div>
        </Band>

        <CtaBand lead="What changes for" em="your sector" tail="?" label="Get in Touch" topic="dpdpa-sector-checklist" />
      </Page>
    </>
  );
}
