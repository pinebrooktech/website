import { dpdpaMetadata, breadcrumbLd, serviceLd, faqLd, type FaqItem } from "@/lib/seo/dpdpa";
import { Card } from "@/components/ui";
import { Band, CheckRows, CtaBand, Faq, Hero, HeroLede, JsonLd, Page, SectionHeading, Steps, body } from "@/components/dpdpa/ui";

const path = "/dpdpa/services/consulting";
const title = "DPDPA consulting: know where you stand";
const description =
  "A DPDPA gap assessment shows what personal data you hold, where it goes, and which duties you are not yet meeting. You leave with a prioritised roadmap.";

export const metadata = dpdpaMetadata({ title, description, path });

// Copy below the hero follows the approved design. FAQ answers are drafts pending review (#25).
const faqs: FaqItem[] = [
  { q: "How long does a gap assessment take?", a: "It depends on how many systems and teams are in scope. We agree the scope first and give you a timeline in writing before work starts." },
  { q: "Who on our side needs to be involved?", a: "A sponsor, plus an owner for each main system: product or engineering, IT or security, legal or compliance, and whoever runs customer support." },
  { q: "Is this legal advice?", a: "No. We compare your practices with the duties in the Act and the Rules and give you a roadmap. Your legal counsel confirms the legal position." },
];

const steps = [
  { t: "Scope", d: "Agree which systems, teams and data are in." },
  { t: "Discover", d: "Interviews, system reviews and data mapping." },
  { t: "Assess", d: "Score each duty and rank the gaps." },
  { t: "Roadmap", d: "A sequenced plan your team can act on." },
];

export default function Consulting() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Consulting", path }]), serviceLd({ name: "DPDPA consulting", path, description }), faqLd(faqs)]} />
      <Page>
        <Hero title="Consulting:" em="know where you stand">
          <HeroLede>A DPDPA gap assessment shows what personal data you hold, where it goes, and which duties you are not yet meeting. You leave with a prioritised roadmap, not a binder.</HeroLede>
        </Hero>

        <Band tone="alt">
          <SectionHeading as="h2" title="What" accent="we do." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card padding="lg" className="flex flex-col gap-4">
              <div className="flex items-center gap-2 h-10" aria-hidden="true">
                <span className="w-9 h-9 rounded-md border-2 border-primary"></span>
                <span className="w-4 h-0.5 bg-primary"></span>
                <span className="w-9 h-9 rounded-full border-2 border-primary"></span>
                <span className="w-4 h-0.5 bg-primary"></span>
                <span className="w-9 h-9 rounded-md bg-primary"></span>
              </div>
              <h3 className="m-0 font-display text-[28px] md:text-[34px] font-medium leading-[1.1] text-ink">Data mapping</h3>
              <p className={body}>Every system, form and vendor that touches personal data, traced from collection to deletion.</p>
            </Card>
            <Card padding="lg" className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5 h-10 justify-center" aria-hidden="true">
                <span className="h-1.5 w-36 rounded-full bg-primary"></span>
                <span className="h-1.5 w-24 rounded-full bg-slate-300"></span>
                <span className="h-1.5 w-32 rounded-full bg-slate-300"></span>
              </div>
              <h3 className="m-0 font-display text-[28px] md:text-[34px] font-medium leading-[1.1] text-ink">Notice and consent audit</h3>
              <p className={body}>We read your notices and consent flows the way the Act does, and mark what needs to change.</p>
            </Card>
            <Card padding="lg" className="flex flex-col gap-4">
              <div className="flex items-center gap-2 h-10" aria-hidden="true">
                <span className="w-10 h-10 rounded-full bg-primary"></span>
                <span className="w-10 h-10 rounded-full bg-slate-400"></span>
                <span className="w-10 h-10 rounded-full bg-slate-300"></span>
              </div>
              <h3 className="m-0 font-display text-[28px] md:text-[34px] font-medium leading-[1.1] text-ink">Vendor risk baseline</h3>
              <p className={body}>Which processors hold your data, under what contract, and where the gaps are.</p>
            </Card>
            <Card padding="lg" className="flex flex-col gap-4">
              <div className="flex items-end gap-2 h-10" aria-hidden="true">
                <span className="w-5 h-3 rounded-sm bg-slate-300"></span>
                <span className="w-5 h-6 rounded-sm bg-slate-400"></span>
                <span className="w-5 h-10 rounded-sm bg-primary"></span>
              </div>
              <h3 className="m-0 font-display text-[28px] md:text-[34px] font-medium leading-[1.1] text-ink">Gap assessment</h3>
              <p className={body}>Each duty under the Act scored against what you do today, ranked by risk and effort.</p>
            </Card>
          </div>
        </Band>

        <Band>
          <SectionHeading as="h2" title="Four steps," accent="in order." />
          <Steps items={steps} />
        </Band>

        <Band tone="alt">
          <div className="flex flex-wrap gap-12 lg:gap-20 items-start">
            <SectionHeading as="h2" title="A clear picture," accent="and a plan." className="flex-[1_1_320px]" />
            <div className="flex-[1_1_480px] min-w-0">
              <CheckRows items={["A data map of systems, purposes and vendors", "A gap register, ranked by risk", "A roadmap into Implementation", "A briefing for leadership"]} />
            </div>
          </div>
        </Band>

        <Faq items={faqs} />
        <CtaBand lead="Find out where" em="you stand" label="Request DPDPA Support" topic="dpdpa-consulting" />
      </Page>
    </>
  );
}
