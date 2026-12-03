"use client";

import { CheckCircle2 } from "lucide-react";
import { Band, Button, GlassPanel, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { useInquiryModal } from "../contexts/InquiryModalContext";

const deliverables = [
  "Technology and Architecture Audit",
  "Operational Gap Analysis",
  "AI and Automation Opportunities",
  "ROI and Cost Savings Estimation",
  "Actionable Improvement Roadmap",
  "Quick Wins Identification",
];

/** The closing call-to-action band of the home page: smoked dark glass (D6). */
export function LeadOffer() {
  const { openModal } = useInquiryModal();

  return (
    <Band tone="dark" aria-label="Operations assessment offer">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-8">
          <SectionHeading
            title="Discover hidden productivity and cost optimization"
            accent="opportunities."
            lead="Get a detailed evaluation of your operations, technology landscape, automation opportunities, and productivity gaps. Receive a practical roadmap within two weeks."
          />
          <dl className="m-0 flex flex-wrap items-center gap-x-8 gap-y-3">
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-sm leading-5 text-text-muted">Assessment value</dt>
              <dd className="m-0 font-display text-xl font-semibold text-ink">Worth ₹2-5 Lakh</dd>
            </div>
            <div className="h-9 w-px bg-rule" aria-hidden="true" />
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-sm leading-5 text-text-muted">Turnaround</dt>
              <dd className="m-0 font-display text-xl font-semibold text-ink">2 weeks delivery</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={0.1}>
          <GlassPanel>
            <h3 className="m-0 mb-7 font-display text-[21px] font-semibold text-ink">Assessment deliverables</h3>
            <ul className="m-0 mb-9 flex list-none flex-col gap-4 p-0">
              {deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3.5 text-text">
                  <CheckCircle2 className="mt-[3px] h-5 w-5 shrink-0 text-accent-text" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button size="lg" variant="secondary" className="w-full" onClick={() => openModal("Operations assessment")}>
              Get in Touch
            </Button>
          </GlassPanel>
        </Reveal>
      </div>
    </Band>
  );
}
