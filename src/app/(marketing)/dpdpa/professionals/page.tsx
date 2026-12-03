import { dpdpaMetadata, breadcrumbLd } from "../../../lib/dpdpa";
import { RoleExplorer } from "../../../components/dpdpa/RoleExplorer";
import { Band, FormBand, JsonLd, Page, card, serif } from "../../../components/dpdpa/ui";

const path = "/dpdpa/professionals";
const title = "DPDPA for the people doing the work";
const description = "Plain guides for each role that carries the Act day to day: what you own, what to do first, and the terms you will hear.";

// noindex until the compliance, IT and product role content is reviewed (#25).
export const metadata = dpdpaMetadata({ title, description, path, index: false });

// The guide documents are owned by PineBrook's internal team. These cards show what is planned.
const guides = [
  { t: "The DPO's first 90 days", d: "A sequence for a new privacy owner.", top: "bg-[#0b1326] text-white" },
  { t: "Rights requests, end to end", d: "From intake to closure, with templates.", top: "bg-[#0066D6] text-white" },
  { t: "Breach response playbook", d: "Who does what in the first hours.", top: "bg-[#c3d0ea] text-[#0b1326]" },
];

export default function Professionals() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "For professionals", path }])} />
      <Page>
        <RoleExplorer />

        <Band tone="alt">
          <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px]">Guides</h2>
          <ul className="list-none m-0 p-0 grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.map((g) => (
              <li key={g.t} className={`${card} overflow-hidden flex flex-col`}>
                <div className={`${g.top} h-44 p-6 flex items-end`}>
                  <span className={`${serif} text-[26px] leading-tight`}>{g.t}</span>
                </div>
                <p className="m-0 px-6 py-5 text-base text-[#374662]">{g.d}</p>
              </li>
            ))}
          </ul>
        </Band>

        <FormBand lead="Get the" em="role guide" id="role-guide" topic="dpdpa-role-guide" button="Get the role guide" purpose="send this guide" />
      </Page>
    </>
  );
}
