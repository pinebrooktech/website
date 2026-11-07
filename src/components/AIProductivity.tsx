"use client";

import { motion } from "motion/react";
import { Bot, Activity, ShieldCheck, TrendingUp, Cpu, Network } from "lucide-react";
import { OrbitingCircles } from "./OrbitingCircles";

export function AIProductivity() {
  const chips = [
    { icon: Bot, label: "Agentic AI" },
    { icon: Activity, label: "Observability Platforms" },
    { icon: ShieldCheck, label: "Auto-Healing Systems" },
    { icon: TrendingUp, label: "Predictive Analytics" },
    { icon: Cpu, label: "Process Automation" },
    { icon: Network, label: "Operational Intelligence" }
  ];

  const stats = [
    { value: "20-30%", label: "EFFICIENCY GAIN" },
    { value: "30-40%", label: "COST REDUCTION" },
    { value: "95%", label: "ERROR REDUCTION" },
    { value: "99.9%", label: "SYSTEM UPTIME" }
  ];

  const chipClass =
    "absolute w-36 h-16 flex items-center justify-center p-2 rounded-xl bg-white border border-[#c3d0ea] hover:border-[#0066D6] text-center cursor-default transition-colors duration-300";

  return (
    <section className="py-28 bg-[#fbfcfe] relative overflow-hidden" id="automation">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left Column - Circular Flowchart / Mobile Engine Flow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative w-full min-h-[620px] sm:h-[600px] bg-[#eef3fb] rounded-2xl border border-[#d5deee] overflow-hidden flex items-center justify-center p-6 sm:p-8"
          >
            {/* Desktop & Tablet View: Circular Orbiting Network */}
            <div className="hidden sm:flex relative z-10 w-[500px] h-[500px] items-center justify-center overflow-visible scale-[0.75] md:scale-[0.85] lg:scale-100 transition-transform duration-300">
              {/* Central Core Node */}
              <div className="absolute z-20 w-32 h-32 rounded-full bg-[#0066D6] flex flex-col items-center justify-center text-center p-3">
                <span className="text-base font-display font-bold text-white leading-tight">AI AUTOMATION</span>
              </div>

              {/* Clockwise Orbit (Inner: 3 items) */}
              <OrbitingCircles radius={135} duration={30} path={true} pathClassName="stroke-[#8a9ac0]">
                {["Agentic AI", "Observability Platforms", "Auto-Healing Systems"].map((label, i) => (
                  <div key={i} className={chipClass}>
                    <span className="text-sm leading-tight font-semibold text-[#0b1326]">{label}</span>
                  </div>
                ))}
              </OrbitingCircles>

              {/* Counter-Clockwise Orbit (Outer: 3 items, reverse) */}
              <OrbitingCircles radius={250} duration={40} reverse path={true} pathClassName="stroke-[#8a9ac0]">
                {["Predictive Analytics", "Process Automation", "Operational Intelligence"].map((label, i) => (
                  <div key={i} className={chipClass}>
                    <span className="text-sm leading-tight font-semibold text-[#0b1326]">{label}</span>
                  </div>
                ))}
              </OrbitingCircles>
            </div>

            {/* Mobile View: Vertical Engine Flow Timeline */}
            <div className="sm:hidden flex flex-col items-stretch w-full py-4 z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="relative flex-shrink-0 w-24 h-12 rounded-full bg-[#0066D6] flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-display font-bold text-white leading-tight">AI AUTOMATION</span>
                </div>
                <div className="flex-1">
                  <div className="h-[1px] bg-[#8a9ac0]/60 w-full"></div>
                </div>
              </div>

              {/* Vertical Timeline/List */}
              <div className="relative pl-6 border-l border-[#c3d0ea] flex flex-col gap-4">
                <div className="absolute top-0 left-[-1px] w-[1px] bg-[#0066D6] animate-scan-down h-full"></div>
                <div className="absolute top-0 left-[-1px] w-[1px] bg-[#0066D6] animate-scan-down h-full [animation-delay:1.5s]"></div>
                <div className="absolute top-0 left-[-1px] w-[1px] bg-[#0066D6] animate-scan-down h-full [animation-delay:3s]"></div>

                {chips.map(({ icon: Icon, label }, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.08 }}
                    className="relative group flex items-center"
                  >
                    <div className="absolute left-[-24px] w-6 h-[1px] bg-[#c3d0ea] group-hover:bg-[#0066D6] transition-colors duration-300"></div>
                    <div className="absolute left-[-26px] w-1 h-1 rounded-full bg-[#0066D6]"></div>

                    <div
                      className="w-full p-3.5 rounded-xl bg-white border border-[#c3d0ea] transition-colors duration-300 hover:border-[#0066D6]"
                      style={{
                        animation: "card-glow-light 6s ease-in-out infinite",
                        animationDelay: `${idx * 1.0}s`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-[#0066D6]" aria-hidden="true" />
                        <span className="text-sm font-semibold text-[#0b1326]">{label}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="m-0 text-4xl md:text-5xl font-display font-semibold leading-[1.1] tracking-[-0.02em] text-[#0b1326]"
            >
              AI-powered productivity <span className="text-[#0066D6]">engineering.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="m-0 text-lg max-w-[520px] leading-relaxed text-[#3a4660]"
            >
              We move beyond basic script automation. By integrating cognitive AI models and self-healing architectures, we engineer operational systems that learn, adapt, and scale dynamically.
            </motion.p>

            <div className="grid grid-cols-2 gap-6 pt-7 mt-6 border-t border-[#c3d0ea]">
              {stats.map((stat, i) => (
                <div key={i}>
                  <div className="text-[30px] font-display font-bold text-[#0b1326] tabular-nums">{stat.value}</div>
                  <div className="eyebrow text-[13px] tracking-[0.08em] text-[#3a4660]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
