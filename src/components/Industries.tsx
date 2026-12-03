"use client";

import { Building2, HeartPulse, Landmark, Truck } from "lucide-react";
import { Band, Button, Card, SectionHeading } from "./ui";
import { CrossNav } from "./CrossNav";
import { Reveal } from "./Reveal";
import { useInquiryModal } from "../contexts/InquiryModalContext";

const verticals = [
  {
    id: "healthcare",
    icon: HeartPulse,
    name: "Healthcare Analytics",
    headline: "Modernizing legacy data systems to meet stringent SLAs. We build automated data pipelines that eliminate reporting latency and ensure HIPAA-compliant operational visibility.",
    outcomes: ["Zero data latency incidents", "42% cost savings", "3x processing speed"],
  },
  {
    id: "manufacturing",
    icon: Landmark,
    name: "Global Manufacturing",
    headline: "Consolidating fragmented vendor environments into unified Global Capability Centres (GCC). We standardize service delivery across global facilities.",
    outcomes: ["98% SLA compliance", "Predictable IT spend", "60% reduction in tickets"],
  },
  {
    id: "pharma",
    icon: Truck,
    name: "Pharma Distribution",
    headline: "Deploying AI productivity engineering to automate high-volume manual order and document processing, uncapping revenue growth.",
    outcomes: ["+85% Productivity", "<0.1% Error Rate", "40 FTEs freed up"],
  },
  {
    id: "midmarket",
    icon: Building2,
    name: "Global Mid-market",
    headline: "Providing enterprise-grade technology leadership and managed operations to mid-market firms looking to scale without proportionally inflating their IT headcount.",
    outcomes: ["Automated workflows", "Scalable architecture", "Talent sourcing"],
  },
];

export function Industries() {
  const { openModal } = useInquiryModal();

  return (
    <>
      <Band id="industries" className="pb-8 pt-36 md:pb-12 md:pt-44">
        <SectionHeading
          as="h1"
          title=""
          accent="Industries."
          lead="We deliver managed operations, AI automation, and strategic technology leadership that improve resilience, strengthen security, optimize costs, and keep your business running with confidence."
        />
      </Band>

      <Band tone="alt">
        <SectionHeading title="Where we deliver" accent="impact." align="center" className="mb-16" />

        <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
          {verticals.map((v, vi) => {
            const Icon = v.icon;
            return (
              <Reveal as="li" key={v.name} id={v.id} delay={(vi % 2) * 0.1} className="flex scroll-mt-28">
                <Card padding="lg" className="w-full">
                  <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rule bg-field">
                      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="m-0 font-display text-xl font-medium leading-tight text-ink md:text-2xl">{v.name}</h3>
                  </div>
                  <p className="m-0 mb-6 text-base leading-relaxed text-text md:text-lg">{v.headline}</p>
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {v.outcomes.map((o) => (
                      <li key={o} className="flex items-center gap-2 text-sm font-medium text-ink">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                        {o}
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>
            );
          })}
        </ul>

        <div className="mt-20 flex flex-col items-center gap-6 text-center">
          <p className="m-0 max-w-xl text-base text-text">Not sure which model fits your sector? We start with a diagnostic.</p>
          <Button variant="secondary" size="lg" onClick={() => openModal("Discovery call")}>Get in Touch</Button>
        </div>
      </Band>

      <CrossNav
        title="Discover our capabilities and"
        accent="philosophy."
        items={[
          { href: "/capabilities", title: "Capabilities", body: "Digital Advisory, Global Capability Centre (GCC), and Business Productivity Engineering.", cta: "Explore Capabilities" },
          { href: "/mission", title: "Our Mission", body: "High altitude talent. Global scale delivery. Learn how we assemble teams with zero friction.", cta: "Explore Our Mission" },
        ]}
        closing={{ title: "Contact", accent: "PineBrook.", body: "Speak directly with our leadership team to evaluate your company's operational needs.", topic: "Discovery call" }}
      />
    </>
  );
}
