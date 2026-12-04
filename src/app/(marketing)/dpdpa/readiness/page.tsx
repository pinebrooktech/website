import { dpdpaMetadata, breadcrumbLd } from "@/lib/seo/dpdpa";
import { ReadinessCheck } from "@/components/dpdpa/ReadinessCheck";
import { Hero, HeroLede, JsonLd, Page, wrap } from "@/components/dpdpa/ui";

const path = "/dpdpa/readiness";
const title = "DPDPA readiness assessment";
const description =
  "Answer about 20 questions across ten DPDPA areas, then sign in to see your readiness score, a Red, Amber, Green view by area, your top gaps and a 90-day roadmap.";

export const metadata = dpdpaMetadata({ title, description, path });

export default function Readiness() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Readiness assessment", path }])} />
      <Page>
        <Hero title="Check your" em="DPDPA readiness">
          <HeroLede>Four details about you, then ten areas of the Act. Sign in to see your score, your top gaps and a 90-day roadmap.</HeroLede>
        </Hero>
        <section className="px-(--band-x) pb-20 md:pb-28">
          <div className={`${wrap} flex flex-col gap-8`}>
            <ReadinessCheck />
            <p className="m-0 text-sm text-text-muted">
              Your answers stay in this browser until you finish. Finishing takes you to sign-in, and only then are they stored in your workspace, where your result is shown. Not legal advice.
            </p>
          </div>
        </section>
      </Page>
    </>
  );
}
