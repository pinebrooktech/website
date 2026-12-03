import { dpdpaMetadata, breadcrumbLd, faqLd, type FaqItem } from "../../../lib/dpdpa";
import { OrgExplorer } from "../../../components/dpdpa/OrgExplorer";
import { Band, CtaBand, Faq, JsonLd, Page } from "../../../components/dpdpa/ui";

const path = "/dpdpa/organisations";
const title = "What DPDPA asks of an organisation your size";
const description =
  "Every organisation that handles digital personal data has the same core duties. Size changes how much work it takes, and the largest data holders carry extra duties.";

// noindex until the startup and enterprise content and the exemption wording are reviewed (#25).
export const metadata = dpdpaMetadata({ title, description, path, index: false });

const faqs: FaqItem[] = [
  { q: "Are startups exempt?", a: "The Act lets the government exempt some classes of organisation, and it names startups as one it may consider. Check what is notified at the time, and assume the core duties apply until you confirm an exemption with your counsel." },
  { q: "How do we know if we are an SDF?", a: "The government names Significant Data Fiduciaries by notification, based on factors such as the volume and sensitivity of the data they handle. Check the notifications and ask your counsel. We can help you prepare either way." },
  { q: "We are small. Where do we begin?", a: "With a map of the data you hold and a clear notice. Those are the first two steps most teams take." },
];

const rows = [
  ["Typical first step", "Data map and notices", "Gap assessment", "Programme across business units"],
  ["Who owns it", "A founder or ops lead", "Compliance or IT head", "DPO and privacy team"],
  ["Where it gets hard", "Time and know-how", "Many tools, few owners", "Legacy systems and scale"],
  ["Extra duties", "Possible exemptions, if notified", "Core duties", "SDF duties, if designated"],
];

export default function Organisations() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "For organisations", path }]), faqLd(faqs)]} />
      <Page>
        <OrgExplorer />

        <Band>
          <div className="bg-[#0b1326] rounded-[24px] px-8 py-8 md:px-12 flex flex-wrap items-center gap-6 md:gap-16">
            <h2 className="m-0 flex-[0_1_300px] font-display font-medium text-[28px] md:text-[34px] leading-[1.1] text-white">Significant Data Fiduciaries</h2>
            <p className="m-0 flex-[1_1_380px] text-base text-[#e4eaf6]">
              The government can name organisations as Significant Data Fiduciaries based on the volume and sensitivity of data they handle. They must appoint a DPO and run independent audits and impact assessments.
            </p>
          </div>
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px]">
            Side by side
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse border-t-2 border-[#0b1326] text-base">
              <caption className="sr-only">How the duties compare across organisation sizes</caption>
              <thead>
                <tr>
                  <td className="py-4"></td>
                  {["Startups and MSMEs", "Mid-market", "Large enterprises"].map((h) => (
                    <th key={h} scope="col" className="py-4 text-left text-xs font-normal uppercase tracking-wider text-[#566485]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([k, a, b, c]) => (
                  <tr key={k} className="border-t border-[#d9e2f1]">
                    <th scope="row" className="py-5 pr-6 text-left font-semibold">{k}</th>
                    <td className="py-5 pr-6 text-[#374662]">{a}</td>
                    <td className="py-5 pr-6 text-[#374662]">{b}</td>
                    <td className="py-5 text-[#374662]">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Band>

        <Faq items={faqs} />
        <CtaBand lead="Scoped to" em="your size" label="Request a scoped readiness audit" topic="dpdpa-organisations" />
      </Page>
    </>
  );
}
