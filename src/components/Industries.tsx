"use client";

import { Building2, HeartPulse, Landmark, Truck, ArrowUpRight } from "lucide-react";
import { Button } from "./Button";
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
      <section className="relative" id="industries">
        {/* Hero */}
        <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-[url('/images/himalayas.jpg')] bg-cover bg-center" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-black/30" aria-hidden="true" />
          <div className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-32 text-center">
            <h1 className="m-0 mb-6 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">Industries</h1>
            <p className="m-0 mx-auto max-w-4xl text-lg leading-relaxed text-white md:text-xl">
              We deliver managed operations, AI automation, and strategic technology leadership that improve resilience, strengthen security, optimize costs, and keep your business running with confidence.
            </p>
          </div>
        </div>

        {/* Industry verticals */}
        <div className="bg-lt-surface px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <h2 className="m-0 mb-16 text-center font-display text-3xl font-medium text-lt-ink md:text-5xl">
              Where we deliver <span className="text-brand-primary">impact</span>
            </h2>

            <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
              {verticals.map((v, vi) => {
                const Icon = v.icon;
                return (
                  <Reveal as="li" key={v.name} id={v.id} delay={(vi % 2) * 0.1} className="scroll-mt-28 rounded-2xl border border-lt-rule bg-white p-8 hover:border-brand-primary">
                    <div className="mb-6 flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-lt-rule bg-lt-alt">
                        <Icon className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                      </div>
                      <h3 className="m-0 font-display text-xl font-medium leading-tight text-lt-ink md:text-2xl">{v.name}</h3>
                    </div>
                    <p className="m-0 mb-6 text-base leading-relaxed text-lt-ink md:text-lg">{v.headline}</p>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                      {v.outcomes.map((o) => (
                        <li key={o} className="flex items-center gap-2 text-sm font-medium text-lt-ink">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary" aria-hidden="true" />
                          {o}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                );
              })}
            </ul>

            <div className="mt-20 text-center">
              <p className="m-0 mx-auto mb-8 max-w-xl text-base text-lt-ink">Not sure which model fits your sector? We start with a diagnostic.</p>
              <Button onClick={() => openModal("industries")} className="group h-12 rounded-[10px] px-8 text-base font-semibold shadow-none hover:shadow-none">
                Get in Touch
                <ArrowUpRight className="ml-2 h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <CrossNav
        title="Discover our capabilities and philosophy"
        items={[
          { href: "/capabilities", title: "Capabilities", body: "Digital Advisory, Global Capability Centre (GCC), and Business Productivity Engineering.", cta: "Explore Capabilities" },
          { href: "/mission", title: "Our Mission", body: "High altitude talent. Global scale delivery. Learn how we assemble teams with zero friction.", cta: "Explore Our Mission" },
          { href: "/contact", title: "Contact PineBrook", body: "Speak directly with our leadership team to evaluate your company's operational needs.", cta: "Get in Touch", accent: true },
        ]}
      />
    </>
  );
}
