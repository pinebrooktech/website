"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Band, Button } from "./ui";
import { Reveal } from "./Reveal";
import { ONBOARD } from "@/lib/onboard";

const deliverables = [
  "Technology and architecture audit",
  "Operational gap analysis",
  "AI and automation opportunities",
  "ROI and cost savings estimate",
  "A practical improvement roadmap",
  "Quick wins you can act on now",
];

/** The home page's assessment offer, in its original look: one light two-pane card. The button opens a request in the workspace. */
export function LeadOffer() {
  return (
    <Band tone="alt" aria-labelledby="lead-offer-title">
      <Reveal>
        <div className="lead-offer grid overflow-hidden lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-6 border-b border-rule p-8 md:p-14 lg:border-r lg:border-b-0">
            <h2 id="lead-offer-title" className="m-0 font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-ink lg:text-[38px]">
              Discover hidden productivity and cost optimization opportunities.
            </h2>
            <p className="m-0 text-lg leading-relaxed text-text">
              Get a detailed evaluation of your operations, technology landscape, automation opportunities, and productivity gaps. Receive a practical roadmap within two weeks.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <span className="font-display text-xl font-semibold text-ink">Worth ₹2-5 Lakh</span>
              <span className="h-7 w-px bg-edge" aria-hidden="true" />
              <span className="font-display text-xl font-semibold text-ink">2 Weeks Delivery</span>
            </div>
          </div>

          <div className="lead-offer__side p-8 md:p-14">
            <h3 className="m-0 mb-7 font-display text-[21px] font-semibold text-ink">Assessment Deliverables</h3>
            <ul className="m-0 mb-9 flex list-none flex-col gap-[18px] p-0">
              {deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3.5 text-ink">
                  <CheckCircle2 className="mt-[3px] h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button size="lg" className="w-full" href={ONBOARD.request()}>
              Book Your Assessment <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Reveal>
    </Band>
  );
}
