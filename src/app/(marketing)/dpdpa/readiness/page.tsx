import { dpdpaMetadata, breadcrumbLd } from "../../../lib/dpdpa";
import { ReadinessCheck } from "../../../components/dpdpa/ReadinessCheck";
import { Hero, HeroLede, JsonLd, Page, wrap } from "../../../components/dpdpa/ui";

const path = "/dpdpa/readiness";
const title = "DPDPA readiness assessment";
const description =
  "Answer about 20 questions across ten DPDPA areas and get a readiness score, a Red, Amber, Green view by area, your top gaps and a 90-day roadmap.";

export const metadata = dpdpaMetadata({ title, description, path });

export default function Readiness() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Readiness assessment", path }])} />
      <Page>
        <Hero title="Check your" em="DPDPA readiness">
          <HeroLede>Four details about you, then ten areas of the Act. You get a score, your top gaps and a 90-day roadmap.</HeroLede>
        </Hero>
        <section className="px-6 md:px-12 pb-20 md:pb-28">
          <div className={`${wrap} flex flex-col gap-8`}>
            <ReadinessCheck />
            <p className="m-0 text-sm text-[#566485]">
              Your answers stay in this browser and are not sent to us. Booking a walkthrough asks for your consent first. Not legal advice.
            </p>
          </div>
        </section>
      </Page>
    </>
  );
}
