import { dpdpaMetadata, breadcrumbLd, serviceLd, faqLd, type FaqItem } from "../../../../lib/dpdpa";
import { Band, CtaBand, Faq, Hero, HeroLede, JsonLd, NumberedRows, Page, card, h2 } from "../../../../components/dpdpa/ui";

const path = "/dpdpa/services/governance";
const title = "DPDPA governance: keep it working";
const description =
  "Controls drift as systems, vendors and teams change. We keep them current with regular reviews, DPO support and a breach plan your team has already rehearsed.";

export const metadata = dpdpaMetadata({ title, description, path });

// Copy below the hero follows the approved design. FAQ answers are drafts pending review (#25).
const faqs: FaqItem[] = [
  { q: "Do we need a Data Protection Officer?", a: "The Act requires one for organisations designated as Significant Data Fiduciaries. Other organisations can still name a privacy lead, and we can support either." },
  { q: "How does breach reporting work?", a: "The Act asks you to tell the Data Protection Board and the people affected. The form and timing come from the Rules, and CERT-In has its own rules for cyber incidents. We set out who does what in your runbook and confirm the detail with your legal team." },
  { q: "Can governance start on its own?", a: "Yes, if your controls are already in place. We begin with a review to see what to fix first." },
];

const quarters = [
  { q: "Q1", t: "Review", d: "Data map and vendors re-checked." },
  { q: "Q2", t: "Test", d: "Breach drill and rights-request test." },
  { q: "Q4", t: "Report", d: "A plain status note for leadership." },
  { q: "Q3", t: "Update", d: "Notices, policies and controls refreshed." },
];

const provide = [
  { t: "DPO support", d: "An outside Data Protection Officer, or backing for the one you have." },
  { t: "Periodic reviews", d: "Scheduled checks against the Act and the Rules as they change." },
  { t: "Breach runbooks", d: "Who does what, and who is told, when personal data is exposed." },
  { t: "Vendor monitoring", d: "Processors re-assessed as contracts renew." },
];

export default function Governance() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "Governance", path }]), serviceLd({ name: "DPDPA governance", path, description }), faqLd(faqs)]} />
      <Page>
        <Hero title="Governance:" em="keep it working">
          <HeroLede>Controls drift as systems, vendors and teams change. We keep them current with regular reviews, DPO support and a breach plan your team has already rehearsed.</HeroLede>
        </Hero>

        <Band tone="alt">
          <div className="flex flex-wrap gap-12 lg:gap-16 items-center">
            <div className="flex-[1_1_340px] min-w-0 flex flex-col gap-5">
              <h2 className={h2}>Review, test, update, report</h2>
              <p className="m-0 text-base text-[#374662]">The same four quarters each year, so nothing is left to the week before an audit.</p>
            </div>
            <ul className="list-none m-0 p-0 flex-[1_1_480px] min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {quarters.map((x) => (
                <li key={x.q} className={`${card} p-6 flex flex-col gap-1.5`}>
                  <div className="font-display text-[28px] font-medium leading-tight">
                    <span className="text-[#0066D6]">{x.q}</span> {x.t}
                  </div>
                  <p className="m-0 text-base text-[#374662]">{x.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </Band>

        <Band>
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[32px]">What we provide</h2>
          <NumberedRows items={provide} />
        </Band>

        <Faq items={faqs} />
        <CtaBand lead="Keep your controls" em="working" label="Set up your governance plan" topic="dpdpa-governance" />
      </Page>
    </>
  );
}
