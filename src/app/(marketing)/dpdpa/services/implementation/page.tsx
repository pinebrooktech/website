import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd, serviceLd, faqLd, type FaqItem } from "../../../../lib/dpdpa";
import { Band, CtaBand, Faq, Hero, HeroLede, JsonLd, NumberedRows, Page, Steps, h2 } from "../../../../components/dpdpa/ui";

const path = "/dpdpa/services/implementation";
const title = "DPDPA implementation: fix it, safely";
const description =
  "Our engineers build the controls the Act needs into your real systems, so consent, rights requests and deletion work in production without breaking how customers use your product.";

export const metadata = dpdpaMetadata({ title, description, path });

// Copy below the hero follows the approved design. FAQ answers are drafts pending review (#25).
const faqs: FaqItem[] = [
  { q: "Do you work with our existing stack?", a: "Yes. We build into the systems you already run, and we agree the approach with your engineers during scoping." },
  { q: "Do we need a consent management tool?", a: "Not always. Some teams buy a tool and others build the flow into their product. We recommend one after looking at your systems and how many places you collect data." },
  { q: "Can we start without a gap assessment?", a: "You can, but we run a short scoping step first, because controls need a map of what data you hold and where it sits." },
];

const build = [
  { t: "Consent flows", d: "Notices and choices in your apps and forms, with a record of every consent and its withdrawal." },
  { t: "Rights request handling", d: "A route for people to see, correct or erase their data, tracked from request to closure." },
  { t: "Retention and deletion", d: "Retention rules per data type, and deletion jobs that run on schedule." },
  { t: "Access controls", d: "Who can see what, logged, with encryption where it matters." },
];

const steps = [
  { t: "Scope", d: "Start from the Consulting roadmap." },
  { t: "Build", d: "Controls built with your engineers." },
  { t: "Test", d: "Checked against real customer journeys." },
  { t: "Hand over", d: "Runbooks and training for your team." },
];

const flow = ["Plain notice", "Choice per purpose", "Consent record", "Withdraw any time"];

export default function Implementation() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Implementation", path }]), serviceLd({ name: "DPDPA implementation", path, description }), faqLd(faqs)]} />
      <Page>
        <Hero title="Implementation:" em="fix it, safely">
          <HeroLede>Our engineers build the controls the Act needs into your real systems, so consent, rights requests and deletion work in production without breaking how customers use your product.</HeroLede>
        </Hero>

        <section className="px-6 md:px-12 pb-16 md:pb-24">
          <div className="max-w-[1200px] mx-auto bg-[#0b1326] rounded-[28px] px-6 py-10 md:px-12 md:py-14 flex flex-col gap-8">
            <h2 className="m-0 font-display font-medium text-[28px] md:text-[36px] text-white">A consent flow, as we build it</h2>
            <ol className="list-none m-0 p-0 flex flex-wrap items-center gap-4">
              {flow.map((f, i) => (
                <li key={f} className="flex items-center gap-4">
                  <span
                    className={`px-6 py-5 rounded-xl border text-xl md:text-2xl text-white ${i === 2 ? "border-[#4fc3f0] bg-[#101a33]" : "border-[#26304d]"}`}
                  >
                    {f}
                  </span>
                  {i < flow.length - 1 && <ArrowRight className="w-5 h-5 text-[#4fc3f0] hidden sm:block" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Band tone="alt">
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[32px]">What we build</h2>
          <NumberedRows items={build} />
        </Band>

        <Band>
          <h2 className={h2}>Four steps, in order</h2>
          <Steps items={steps} />
        </Band>

        <Faq items={faqs} />
        <CtaBand lead="Build it into" em="your systems" label="Talk to a privacy engineer" topic="dpdpa-implementation" />
      </Page>
    </>
  );
}
