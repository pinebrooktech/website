"use client";

import { motion } from "motion/react";
import { Button } from "./Button";
import { CheckCircle2 } from "lucide-react";
import { useInquiryModal } from "../contexts/InquiryModalContext";

export function LeadOffer() {
  const { openModal } = useInquiryModal();
  const deliverables = [
    "Technology and Architecture Audit",
    "Operational Gap Analysis",
    "AI and Automation Opportunities",
    "ROI and Cost Savings Estimation",
    "Actionable Improvement Roadmap",
    "Quick Wins Identification"
  ];

  return (
    <section className="py-24 bg-[#eef3fb] relative">
      <div className="container mx-auto px-6 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-[#d5deee] bg-white overflow-hidden grid lg:grid-cols-2 transition-colors duration-300 hover:border-[#0066D6]"
        >
          {/* Left Side */}
          <div className="p-8 md:p-14 flex flex-col justify-center gap-6 border-b lg:border-b-0 lg:border-r border-[#d5deee]">
            <h2 className="m-0 text-3xl lg:text-[38px] font-display font-semibold leading-[1.1] tracking-[-0.02em] text-[#0b1326]">
              Discover hidden productivity and cost optimization opportunities.
            </h2>

            <p className="m-0 text-lg leading-relaxed text-[#3a4660]">
              Get a detailed evaluation of your operations, technology landscape, automation opportunities, and productivity gaps. Receive a practical roadmap within two weeks.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <span className="font-display font-semibold text-xl text-[#0b1326]">Worth ₹2-5 Lakh</span>
              <div className="w-px h-7 bg-[#c3d0ea]" aria-hidden="true"></div>
              <span className="font-display font-semibold text-xl text-[#0b1326]">2 Weeks Delivery</span>
            </div>
          </div>

          {/* Right Side */}
          <div className="p-8 md:p-14 bg-[#f5f8fd]">
            <h3 className="m-0 mb-7 text-[21px] font-display font-semibold text-[#0b1326]">Assessment Deliverables</h3>
            <ul className="list-none m-0 mb-9 p-0 flex flex-col gap-[18px]">
              {deliverables.map((item, i) => (
                <li key={i} className="flex items-start gap-3.5 text-[#0b1326]">
                  <CheckCircle2 className="w-5 h-5 text-[#0066D6] shrink-0 mt-[3px]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Button
              size="lg"
              className="w-full group bg-[#0066D6] hover:bg-[#0053b0] shadow-none hover:shadow-none font-semibold rounded-[10px] focus-visible:ring-2 focus-visible:ring-[#0066D6] focus-visible:ring-offset-2"
              withArrow
              onClick={openModal}
            >
              Let's Build Together
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
