import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd } from "../../../lib/dpdpa";
import { dataKinds, sectors } from "../../../components/dpdpa/sectors";
import { AskLink } from "../../../components/dpdpa/Cta";
import { Band, CtaBand, Hero, HeroLede, JsonLd, Page, card, h2, h3, linkCls } from "../../../components/dpdpa/ui";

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

        <section className="px-6 md:px-12 pb-16 md:pb-24">
          <ul className="max-w-[1200px] mx-auto list-none m-0 p-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sectors.map((s) => (
              <li key={s.slug} className={`${card} p-8 flex flex-col justify-between gap-6 min-h-[220px]`}>
                <div className="flex flex-col gap-3">
                  <h2 className={h3}>{s.name}</h2>
                  <p className="m-0 text-base text-[#374662]">{s.blurb}</p>
                </div>
                <Link href={`/dpdpa/industries/${s.slug}`} className={`${linkCls} inline-flex items-center gap-1.5`}>
                  {s.linkLabel} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li className="rounded-[20px] border border-dashed border-[#8697be] p-8 flex flex-col justify-between gap-6 min-h-[220px]">
              <div className="flex flex-col gap-3">
                <h2 className={h3}>Telecom, manufacturing, hospitality</h2>
                <p className="m-0 text-base text-[#374662]">Coming next, on the same template.</p>
              </div>
              <AskLink label="Ask about your sector" topic="dpdpa-other-sector" />
            </li>
          </ul>
        </section>

        <Band tone="alt">
          <div className="flex flex-col gap-3">
            <h2 className={h2}>Data each sector commonly handles</h2>
            <p className="m-0 text-base text-[#374662]">A starting view, not a rule. Your data map is what counts.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse border-t-2 border-[#0b1326] text-base">
              <caption className="sr-only">Kinds of personal data each sector commonly handles</caption>
              <thead>
                <tr>
                  <td className="py-4"></td>
                  {dataKinds.map((k) => (
                    <th key={k.key} scope="col" className="py-4 text-xs font-normal uppercase tracking-wider text-[#566485] text-center">
                      {k.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sectors.map((s) => (
                  <tr key={s.slug} className="border-t border-[#bfcee9]">
                    <th scope="row" className="py-5 text-left font-semibold">{s.tableLabel}</th>
                    {dataKinds.map((k) => {
                      const main = s.main.includes(k.key);
                      return (
                        <td key={k.key} className="py-5 text-center">
                          <span
                            aria-hidden="true"
                            className={`inline-block w-[18px] h-[18px] rounded-full ${main ? "bg-[#0066D6]" : "border-[1.5px] border-[#8697be]"}`}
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
          <div className="flex gap-6 text-sm text-[#374662]">
            <span className="inline-flex items-center gap-2"><span className="w-[14px] h-[14px] rounded-full bg-[#0066D6]" aria-hidden="true"></span>Main concern</span>
            <span className="inline-flex items-center gap-2"><span className="w-[14px] h-[14px] rounded-full border-[1.5px] border-[#8697be]" aria-hidden="true"></span>Often present</span>
          </div>
        </Band>

        <CtaBand lead="What changes for" em="your sector" tail="?" label="Get your sector checklist" topic="dpdpa-sector-checklist" />
      </Page>
    </>
  );
}
