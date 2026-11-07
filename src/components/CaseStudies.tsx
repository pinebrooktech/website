"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export function CaseStudies() {
  const cases = [
    {
      client: "Global FinTech Provider",
      metric: "45%",
      metricLabel: "Reduction in Cloud Spend",
      desc: "Architected a multi-region automated FinOps pipeline, eliminating zombie infrastructure and optimizing compute allocation."
    },
    {
      client: "Healthcare Logistics",
      metric: "99.99%",
      metricLabel: "Uptime Achieved",
      desc: "Implemented self-healing Kubernetes clusters to prevent critical downtime during peak supply chain operations."
    }
  ];

  return (
    <section className="py-28 bg-[#fbfcfe] relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="flex flex-col gap-4 max-w-[620px]">
            <h2 className="m-0 text-4xl md:text-5xl font-display font-semibold leading-[1.1] tracking-[-0.02em] text-[#0b1326]">
              Proven outcomes.
            </h2>
            <p className="m-0 text-lg leading-relaxed text-[#3a4660]">
              We measure our success strictly by the operational friction we eliminate and the efficiency we unlock.
            </p>
          </div>
          <a href="#" className="inline-flex items-center gap-1.5 text-[#0053b0] font-semibold hover:text-[#0066D6] transition-colors">
            View all case studies <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {cases.map((cs, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group p-8 md:p-11 rounded-2xl bg-white border border-[#d5deee] flex flex-col gap-5 transition-colors duration-300 hover:border-[#0066D6] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-x-4 group-hover:translate-x-0" aria-hidden="true">
                <ArrowUpRight className="w-8 h-8 text-[#0066D6]" />
              </div>

              <h3 className="m-0 font-display text-xl font-semibold leading-snug text-[#0b1326]">{cs.client}</h3>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-5xl md:text-6xl leading-none font-display font-bold text-[#0b1326] tabular-nums">{cs.metric}</span>
                <span className="text-[#0053b0] font-semibold">{cs.metricLabel}</span>
              </div>

              <p className="m-0 leading-relaxed text-[#3a4660] max-w-md">
                {cs.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
