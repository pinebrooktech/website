"use client";

import { motion } from "motion/react";
import { XCircle, CheckCircle2 } from "lucide-react";

export function Comparison() {
  return (
    <section className="py-28 bg-[#eef3fb] relative">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left Column */}
          <div className="flex flex-col gap-6">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="m-0 text-4xl md:text-5xl font-display font-semibold leading-[1.1] tracking-[-0.02em] text-[#0b1326]"
            >
              Why standard approaches <span className="text-[#0066D6]">keep failing.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="m-0 text-lg leading-relaxed text-[#3a4660]"
            >
              Organizations often choose between expensive strategy that isn't actionable, or cheap offshore labor that lacks governance. Both lead to stalled transformations.
            </motion.p>

            <div className="flex flex-col gap-3.5 mt-2">
              {[
                { title: "Large Consulting Firms", desc: "Prohibitively expensive. Strategy heavy, light on implementation. Slow execution cycles." },
                { title: "Traditional IT Vendors", desc: "Junior-heavy regional teams. Weak strategic governance. Poor accountability on outcomes." },
                { title: "Freelancers / Contractors", desc: "Limited scale and bandwidth. Inconsistent delivery standards. High turnover risk." }
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + (i * 0.1) }}
                  className="p-5 rounded-2xl bg-white border border-[#d5deee] flex gap-4 transition-colors duration-300 hover:border-[#0066D6]"
                >
                  <XCircle className="w-6 h-6 text-[#b42318] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                  <div>
                    <h3 className="m-0 font-display font-semibold text-[17px] leading-snug text-[#0b1326]">{item.title}</h3>
                    <p className="m-0 text-[15px] leading-relaxed text-[#3a4660]">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column (The PineBrook Alternative) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="p-8 md:p-12 rounded-2xl bg-white border-2 border-[#0066D6]"
          >
            <h3 className="m-0 mb-9 text-[28px] md:text-[32px] leading-[1.15] font-display font-bold text-[#0b1326]">
              Enterprise Expertise.<br />Practical Execution.
            </h3>

            <div className="flex flex-col gap-7">
              {[
                { title: "Quality-Led Cost Optimization", desc: "Reduce operational overheads by 30-40% without compromising delivery quality or speed." },
                { title: "Senior Leadership Involvement", desc: "Led by veterans with 25+ years of enterprise experience at every touchpoint." },
                { title: "Regional Delivery Advantage", desc: "Leveraging Uttarakhand's emerging tech ecosystem for sustainable, high-quality talent." },
                { title: "Outcome-Based Execution", desc: "We don't just deliver slide decks. We engineer and operate solutions for long-term success." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <CheckCircle2 className="w-6 h-6 text-[#0066D6] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                  <div>
                    <h4 className="m-0 font-display font-semibold text-lg leading-snug text-[#0b1326]">{item.title}</h4>
                    <p className="m-0 text-[15px] leading-relaxed text-[#3a4660]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
