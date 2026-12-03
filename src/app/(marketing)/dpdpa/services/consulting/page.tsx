import { dpdpaMetadata, breadcrumbLd, serviceLd, faqLd, type FaqItem } from "../../../../lib/dpdpa";
import { Band, CheckRows, CtaBand, Faq, Hero, HeroLede, JsonLd, Page, Steps, card, h2, h3 } from "../../../../components/dpdpa/ui";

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
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[32px]">What we do</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`${card} p-8 flex flex-col gap-4`}>
              <div className="flex items-center gap-2 h-10" aria-hidden="true">
                <span className="w-9 h-9 rounded-md border-2 border-[#0066D6]"></span>
                <span className="w-4 h-0.5 bg-[#0066D6]"></span>
                <span className="w-9 h-9 rounded-full border-2 border-[#0066D6]"></span>
                <span className="w-4 h-0.5 bg-[#0066D6]"></span>
                <span className="w-9 h-9 rounded-md bg-[#0066D6]"></span>
              </div>
              <h3 className={h3}>Data mapping</h3>
              <p className="m-0 text-base text-[#374662]">Every system, form and vendor that touches personal data, traced from collection to deletion.</p>
            </div>
            <div className={`${card} p-8 flex flex-col gap-4`}>
              <div className="flex flex-col gap-1.5 h-10 justify-center" aria-hidden="true">
                <span className="h-1.5 w-36 rounded-full bg-[#0066D6]"></span>
                <span className="h-1.5 w-24 rounded-full bg-[#bfcee9]"></span>
                <span className="h-1.5 w-32 rounded-full bg-[#bfcee9]"></span>
              </div>
              <h3 className={h3}>Notice and consent audit</h3>
              <p className="m-0 text-base text-[#374662]">We read your notices and consent flows the way the Act does, and mark what needs to change.</p>
            </div>
            <div className={`${card} p-8 flex flex-col gap-4`}>
              <div className="flex items-center gap-2 h-10" aria-hidden="true">
                <span className="w-10 h-10 rounded-full bg-[#0066D6]"></span>
                <span className="w-10 h-10 rounded-full bg-[#7a9bd3]"></span>
                <span className="w-10 h-10 rounded-full bg-[#bfcee9]"></span>
              </div>
              <h3 className={h3}>Vendor risk baseline</h3>
              <p className="m-0 text-base text-[#374662]">Which processors hold your data, under what contract, and where the gaps are.</p>
            </div>
            <div className={`${card} p-8 flex flex-col gap-4`}>
              <div className="flex items-end gap-2 h-10" aria-hidden="true">
                <span className="w-5 h-3 rounded-sm bg-[#bfcee9]"></span>
                <span className="w-5 h-6 rounded-sm bg-[#7a9bd3]"></span>
                <span className="w-5 h-10 rounded-sm bg-[#0066D6]"></span>
              </div>
              <h3 className={h3}>Gap assessment</h3>
              <p className="m-0 text-base text-[#374662]">Each duty under the Act scored against what you do today, ranked by risk and effort.</p>
            </div>
          </div>
        </Band>

        <Band>
          <h2 className={h2}>Four steps, in order</h2>
          <Steps items={steps} />
        </Band>

        <Band tone="alt">
          <div className="flex flex-wrap gap-12 lg:gap-20 items-start">
            <h2 className={`${h2} flex-[1_1_320px] min-w-0`}>A clear picture, and a plan</h2>
            <div className="flex-[1_1_480px] min-w-0">
              <CheckRows items={["A data map of systems, purposes and vendors", "A gap register, ranked by risk", "A roadmap into Implementation", "A briefing for leadership"]} />
            </div>
          </div>
        </Band>

        <Faq items={faqs} />
        <CtaBand lead="Find out where" em="you stand" label="Request a scoped readiness audit" topic="dpdpa-consulting" />
      </Page>
    </>
  );
}
