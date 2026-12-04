import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd, serviceLd, faqLd, type FaqItem } from "@/lib/seo/dpdpa";
import { GlassPanel } from "@/components/ui";
import { Band, CtaBand, Faq, Hero, HeroLede, JsonLd, NumberedRows, Page, SectionHeading, Steps } from "@/components/dpdpa/ui";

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

        <section className="px-(--band-x) pb-16 md:pb-24">
          <GlassPanel className="max-w-(--wrap) mx-auto flex flex-col gap-8">
            <SectionHeading as="h2" size="sub" title="A consent flow," accent="as we build it." />
            <ol className="list-none m-0 p-0 flex flex-wrap items-center gap-4">
              {flow.map((f, i) => (
                <li key={f} className="flex items-center gap-4">
                  <span
                    className={`px-6 py-5 rounded-xl border text-xl md:text-2xl text-ink ${i === 2 ? "border-primary bg-surface-alt" : "border-rule"}`}
                  >
                    {f}
                  </span>
                  {i < flow.length - 1 && <ArrowRight className="w-5 h-5 text-accent-text hidden sm:block" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </GlassPanel>
        </section>

        <Band tone="alt">
          <SectionHeading as="h2" title="What" accent="we build." />
          <NumberedRows items={build} />
        </Band>

        <Band>
          <SectionHeading as="h2" title="Four steps," accent="in order." />
          <Steps items={steps} />
        </Band>

        <Faq items={faqs} />
        <CtaBand lead="Build it into" em="your systems" label="Request DPDPA Support" topic="dpdpa-implementation" />
      </Page>
    </>
  );
}
