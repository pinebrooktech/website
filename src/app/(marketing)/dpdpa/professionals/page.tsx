import { dpdpaMetadata, breadcrumbLd } from "@/lib/seo/dpdpa";
import { RoleExplorer } from "@/components/dpdpa/RoleExplorer";
import { Card } from "@/components/ui";
import { Band, FormBand, JsonLd, Page, SectionHeading, body } from "@/components/dpdpa/ui";

const path = "/dpdpa/professionals";
const title = "DPDPA for the people doing the work";
const description = "Plain guides for each role that carries the Act day to day: what you own, what to do first, and the terms you will hear.";

// noindex until the compliance, IT and product role content is reviewed (#25).
export const metadata = dpdpaMetadata({ title, description, path, index: false });

// The guide documents are owned by PineBrook's internal team. These cards show what is planned.
const guides = [
  { t: "The DPO's first 90 days", d: "A sequence for a new privacy owner.", top: "bg-slate-200 text-ink" },
  { t: "Rights requests, end to end", d: "From intake to closure, with templates.", top: "bg-primary text-on-primary" },
  { t: "Breach response playbook", d: "Who does what in the first hours.", top: "bg-slate-300 text-ink" },
];

export default function Professionals() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "For professionals", path }])} />
      <Page>
        <RoleExplorer />

        <Band tone="alt">
          <SectionHeading as="h2" title="Guides" />
          <ul className="list-none m-0 p-0 grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.map((g) => (
              <Card as="li" key={g.t} padding="none" className="overflow-hidden flex flex-col">
                <div className={`${g.top} h-44 p-6 flex items-end`}>
                  <span className="font-display text-[26px] leading-tight font-medium">{g.t}</span>
                </div>
                <p className={`${body} px-6 py-5`}>{g.d}</p>
              </Card>
            ))}
          </ul>
        </Band>

        <FormBand
          lead="Get the"
          em="role guide"
          note="We send it to your inbox. Then open your free workspace to track replies, run the readiness check and request DPDPA support."
          id="role-guide"
          topic="dpdpa-role-guide"
          button="Send Me the Guide"
          purpose="send this guide"
        />
      </Page>
    </>
  );
}
