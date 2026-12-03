"use client";

import { Band, Card, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";

const cases = [
  {
    client: "Global FinTech Provider",
    metric: "45%",
    metricLabel: "Reduction in Cloud Spend",
    desc: "Architected a multi-region automated FinOps pipeline, eliminating zombie infrastructure and optimizing compute allocation.",
  },
  {
    client: "Healthcare Logistics",
    metric: "99.99%",
    metricLabel: "Uptime Achieved",
    desc: "Implemented self-healing Kubernetes clusters to prevent critical downtime during peak supply chain operations.",
  },
];

/** Not on the home page yet (page.tsx keeps it commented out). Restyled so it can return without a second pass. */
export function CaseStudies() {
  return (
    <Band tone="alt">
      <Reveal>
        <SectionHeading
          title="Proven"
          accent="outcomes."
          lead="We measure our success strictly by the operational friction we eliminate and the efficiency we unlock."
        />
      </Reveal>

      <ul className="m-0 mt-12 grid list-none gap-6 p-0 md:grid-cols-2">
        {cases.map((cs, i) => (
          <Reveal as="li" key={cs.client} delay={i * 0.1} className="flex">
            <Card padding="lg" className="flex w-full flex-col gap-5">
              <h3 className="m-0 font-display text-xl font-semibold leading-snug text-ink">{cs.client}</h3>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-5xl font-medium leading-none tracking-[-0.025em] text-ink tabular-nums md:text-6xl">{cs.metric}</span>
                <span className="font-medium text-link">{cs.metricLabel}</span>
              </div>
              <p className="m-0 max-w-md leading-relaxed text-text-muted">{cs.desc}</p>
            </Card>
          </Reveal>
        ))}
      </ul>
    </Band>
  );
}
