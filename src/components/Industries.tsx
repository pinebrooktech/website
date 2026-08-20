"use client";

import { motion } from "motion/react";
import { Building2, HeartPulse, Landmark, Truck, ArrowUpRight, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "./Button";
import { useInquiryModal } from "../contexts/InquiryModalContext";

export function Industries() {
  const { openModal } = useInquiryModal();

  const verticals = [
    {
      icon: HeartPulse,
      name: "Healthcare Analytics",
      headline: "Modernizing legacy data systems to meet stringent SLAs. We build automated data pipelines that eliminate reporting latency and ensure HIPAA-compliant operational visibility.",
      outcomes: ["Zero data latency incidents", "42% cost savings", "3x processing speed"],
    },
    {
      icon: Landmark,
      name: "Global Manufacturing",
      headline: "Consolidating fragmented vendor environments into unified Global Capability Centres (GCC). We standardize service delivery across global facilities.",
      outcomes: ["98% SLA compliance", "Predictible IT Spend", "60% reduction in tickets."],
    },
    {
      icon: Truck,
      name: "Pharma Distribution",
      headline: "Deploying AI productivity engineering to automate high-volume manual order and document processing, uncapping revenue growth",
      outcomes: ["+85% Productivity", "<0.1% Error Rate", "40 FTEs freed up"],
    },
    {
      icon: Building2,
      name: "Global Mid-market",
      headline: "Providing enterprise-grade technology leadership and managed operations to mid-market firms looking to scale without proportionally inflating their IT headcount.",
      outcomes: ["Automated workflows", "Scalable architecture", "Talent sourcing"],
    },
  ];

  return (
    <section className="bg-brand-surface relative overflow-hidden" id="industries">
      {/* Hero */}
      <div className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-[calc(100%+100px)] bg-[url('/images/himalayas.jpg')] bg-cover bg-center"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0f17]/50 via-brand-surface/40 to-[#121625]" />
        <div className="absolute top-[20%] left-[10%] w-[600px] h-[600px] bg-brand-primary/25 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[5%] right-[10%] w-[600px] h-[600px] bg-brand-secondary/20 rounded-full blur-[140px] pointer-events-none" />

        <div className="container mx-auto px-6 max-w-7xl relative z-10 text-center pt-32 pb-20">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center justify-center gap-2 text-xs font-mono text-brand-text-muted">
            <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white">Industries</span>
          </nav>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white tracking-tight mb-6 max-w-none mx-auto leading-tight"
          >
            <span className="bg-gradient-to-r from-white via-brand-accent to-brand-secondary bg-clip-text text-transparent">
              Industries
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-brand-text-muted max-w-4xl mx-auto leading-relaxed"
          >
            We deliver managed operations, AI automation, and strategic technology leadership that improve resilience, strengthen security, optimize costs, and keep your business running with confidence.
          </motion.p>
        </div>
      </div>

      {/* Industry verticals */}
      <div className="relative bg-[#121625] z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-brand-primary/10 rounded-full blur-[150px] pointer-events-none z-0" />

        <div className="container mx-auto px-6 max-w-7xl py-24 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="eyebrow text-xs text-brand-secondary block mb-3">SECTOR EXPERTISE</span>
            <h2 className="text-3xl md:text-4xl font-display font-semibold text-white mb-6">
              Where We Deliver Impact
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {verticals.map((vertical, idx) => {
              const Icon = vertical.icon;
              return (
                <motion.div
                  key={vertical.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ type: "spring", duration: 0.6, delay: idx * 0.1 }}
                  className="group p-8 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/40 transition-colors duration-300 shadow-xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-48 h-48 bg-brand-primary/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-brand-primary/10 transition-colors duration-300" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-brand-secondary" />
                      </div>
                      <span className="eyebrow text-xs text-brand-secondary tracking-widest">{vertical.name}</span>
                    </div>

                    <h3 className="text-xl md:text-2xl font-display font-semibold text-white mb-6 leading-relaxed font-normal">
                      {vertical.headline}
                    </h3>

                    <ul className="space-y-2">
                      {vertical.outcomes.map((outcome) => (
                        <li key={outcome} className="flex items-center gap-2 text-sm text-white/90">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary shrink-0" />
                          {outcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="mt-20 text-center">
            <p className="text-brand-text-muted text-sm sm:text-base mb-8 max-w-xl mx-auto">
              Not sure which model fits your sector? We start with a diagnostic.
            </p>
            <Button onClick={openModal} className="group">
              Get in Touch
              <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Button>
          </div>

          {/* Cross-Navigation Section */}
          <div className="mt-24 pt-16 border-t border-brand-border">
            <div className="text-center mb-10">
              <span className="eyebrow text-xs text-brand-secondary block mb-2">EXPLORE NEXT</span>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-white">
                Discover Our Capabilities &amp; Philosophy
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <Link
                href="/capabilities"
                className="p-6 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/50 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <span className="eyebrow text-[10px] text-brand-primary block mb-2">01 / CAPABILITIES</span>
                  <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                    Capabilities
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-brand-text-muted leading-relaxed">
                    Digital Advisory, Global Capability Centre (GCC), and Business Productivity Engineering.
                  </p>
                </div>
                <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Explore Capabilities →</span>
              </Link>

              <Link
                href="/mission"
                className="p-6 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/50 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <span className="eyebrow text-[10px] text-brand-primary block mb-2">02 / MISSION</span>
                  <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                    Our Mission
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-brand-text-muted leading-relaxed">
                    High altitude talent. Global scale delivery. Learn how we assemble teams with zero friction.
                  </p>
                </div>
                <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Explore Our Mission →</span>
              </Link>

              <Link
                href="/contact"
                className="p-6 rounded-2xl bg-brand-surface-container border border-brand-primary/30 hover:border-brand-primary transition-all duration-300 group flex flex-col justify-between bg-gradient-to-b from-brand-primary/5 to-transparent"
              >
                <div>
                  <span className="eyebrow text-[10px] text-brand-primary block mb-2">03 / CONTACT</span>
                  <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                    Contact PineBrook
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-brand-text-muted leading-relaxed">
                    Speak directly with our leadership team to evaluate your company's operational needs.
                  </p>
                </div>
                <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Get in Touch →</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
