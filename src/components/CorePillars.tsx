"use client";

import { motion } from "motion/react";
import { CheckCircle2, Cpu, Layers, Zap } from "lucide-react";

const pillars = [
  {
    id: "advisory",
    label: "Advisory",
    icon: Cpu,
    title: "Strategic Digital Advisory",
    subtitle: "Technology Leadership Without CIO Overhead.",
    whatItIs: "Trusted technology experts to help you make smarter technology decisions, align IT with your business goals, and confidently lead transformation.",
    idealFor: "Organizations undergoing growth, modernization, vendor shifts, or major tech investments.",
    outcomes: ["Better Tech Decisions", "Reduced Project Risk", "Stronger Governance", "Faster Transformation", "Higher Tech ROI"],
    capabilities: ["Technology Strategy", "Digital Transformation", "Fractional CIO Advisory", "Vendor Governance", "Execution Oversight"],
    process: ["Assess", "Align", "Govern", "Execute", "Track"],
  },
  {
    id: "gcc",
    label: "GCC",
    icon: Layers,
    title: "Global Capability Centre (GCC)",
    subtitle: "Operate Better. Spend Less.",
    whatItIs: "An extension of your technology team with skilled professionals, optimized costs, and enterprise-level governance.",
    idealFor: "Organizations with rising IT costs, fragmented vendors, or operational capacity limits.",
    outcomes: ["30-40% Cost Reduction", "98% SLA Compliance", "Improved Reliability", "Vendor Consolidation", "Skilled Talent Access"],
    capabilities: ["Managed IT & Cloud Ops", "Service Desk & Infra", "Application Support", "Vendor Management", "Governance & Reporting"],
    process: ["Assess", "Transition", "Stabilize", "Optimize", "Automate"],
  },
  {
    id: "productivity",
    label: "Productivity",
    icon: Zap,
    title: "Business Productivity Engineering",
    subtitle: "Transform Work. Accelerate Productivity.",
    whatItIs: "Redesigning workflows, automating repetitive tasks, digitizing operations, and applying AI to eliminate manual effort and enable teams to focus on high-value work.",
    idealFor: "Teams hindered by manual processes, slow execution cycles, or workflow bottlenecks.",
    outcomes: ["20-50% Productivity Boost", "Reduced Manual Effort", "Faster Process Execution", "Better Decision Making", "Higher Business Agility"],
    capabilities: ["Workflow Automation", "Process Digitization", "AI-Powered Workflows", "Operational Dashboards", "Automation Accelerators"],
    process: ["Map", "Design", "Build", "Deploy", "Reuse"],
  },
];

export function CorePillars() {
  return (
    <section className="relative overflow-hidden bg-brand-surface py-32 md:py-40" id="capabilities">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-primary/60 to-transparent" />
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full bg-brand-primary/10 blur-[140px] pointer-events-none" />

      <div className="container relative z-10 mx-auto max-w-7xl px-6">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-20 text-center font-display text-4xl font-semibold text-white md:text-6xl"
        >
          Our Core Capabilities
        </motion.h1>

        <div className="space-y-8">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;

            return (
              <motion.article
                key={pillar.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5 }}
                className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-surface-low p-6 shadow-xl md:p-10"
              >
                <div className={`absolute -right-24 top-0 h-72 w-72 rounded-full blur-[100px] ${index % 2 ? "bg-brand-secondary/10" : "bg-brand-primary/15"}`} />

                <div className="relative grid gap-8 lg:grid-cols-12 lg:gap-12">
                  <header className="lg:col-span-4">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-border bg-brand-surface-highest">
                      <Icon className="h-7 w-7 text-brand-secondary" />
                    </div>
                    <span className="eyebrow text-xs font-semibold text-brand-secondary">{pillar.label}</span>
                    <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-white md:text-3xl">{pillar.title}</h2>
                    <p className="mt-2 text-sm font-medium text-brand-accent">{pillar.subtitle}</p>
                  </header>

                  <div className="lg:col-span-8">
                    <div className="grid gap-5 md:grid-cols-3">
                      <div className="rounded-2xl border border-brand-border/50 bg-brand-surface-container/30 p-5 md:col-span-2">
                        <span className="eyebrow block text-[10px] font-semibold text-brand-secondary">WHAT IT IS</span>
                        <p className="mt-3 text-sm leading-relaxed text-brand-text-muted">{pillar.whatItIs}</p>
                      </div>
                      <div className="rounded-2xl border border-brand-border/60 bg-brand-surface-container/60 p-5">
                        <span className="eyebrow block text-[10px] font-semibold text-brand-secondary">IDEAL FOR</span>
                        <p className="mt-3 text-sm leading-relaxed text-white/90">{pillar.idealFor}</p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-5 md:grid-cols-3">
                      <div className="rounded-2xl border border-brand-border/30 bg-brand-surface-container/20 p-5">
                        <span className="eyebrow block text-[10px] font-semibold text-brand-secondary">KEY OUTCOMES</span>
                        <ul className="mt-4 space-y-2.5">
                          {pillar.outcomes.map((outcome) => (
                            <li key={outcome} className="flex items-center gap-2 text-sm font-medium text-white/90">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-brand-border/30 bg-brand-surface-container/20 p-5">
                        <span className="eyebrow block text-[10px] font-semibold text-brand-secondary">CORE CAPABILITIES</span>
                        <ul className="mt-4 space-y-2.5">
                          {pillar.capabilities.map((capability) => (
                            <li key={capability} className="flex items-center gap-2 text-sm font-medium text-white/90">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-secondary" />
                              <span>{capability}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-brand-border bg-brand-surface-container/80 p-5">
                        <span className="eyebrow block text-[10px] font-semibold text-brand-secondary">HOW WE DELIVER</span>
                        <ol className="mt-4 space-y-2">
                          {pillar.process.map((step, stepIndex) => (
                            <li key={step} className="flex items-center gap-3 rounded-lg border border-brand-border/80 bg-brand-surface-low px-3 py-2">
                              <span className="font-mono text-[10px] text-brand-accent">0{stepIndex + 1}</span>
                              <span className="text-sm font-semibold text-white">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
