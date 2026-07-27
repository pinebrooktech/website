"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";
import { Layers, Zap, Cpu, CheckCircle2 } from "lucide-react";

export function CorePillars() {
  const [activeTab, setActiveTab] = useState("gcc");

  const pillars = [
    {
      id: "gcc",
      label: "GCC",
      icon: Layers,
      title: "Global Capability Centre (GCC)",
      subtitle: "Operate Better. Spend Less.",
      whatItIs: "A cost-effective, governance-driven operating structure for managing tech operations, service delivery, and business support—delivering enterprise outcomes with high accountability.",
      idealFor: "Organizations with rising IT costs, fragmented vendors, or operational capacity limits.",
      outcomes: [
        "30-40% Cost Reduction",
        "98% SLA Compliance",
        "Improved Reliability",
        "Vendor Consolidation",
        "Skilled Talent Access"
      ],
      capabilities: [
        "Managed IT & Cloud Ops",
        "Service Desk & Infra",
        "Application Support",
        "Vendor Management",
        "Governance & Reporting"
      ],
      process: ["Assess", "Transition", "Stabilize", "Optimize", "Automate"]
    },
    {
      id: "productivity",
      label: "Productivity",
      icon: Zap,
      title: "Business Productivity Engineering",
      subtitle: "Transform Work. Accelerate Productivity.",
      whatItIs: "Redesigning workflows, automating repetitive tasks, digitizing operations, and applying AI to eliminate manual effort and enable teams to focus on high-value work.",
      idealFor: "Teams hindered by manual processes, slow execution cycles, or workflow bottlenecks.",
      outcomes: [
        "20-50% Productivity Boost",
        "Reduced Manual Effort",
        "Faster Process Execution",
        "Better Decision Making",
        "Higher Business Agility"
      ],
      capabilities: [
        "Workflow Automation",
        "Process Digitization",
        "AI-Powered Workflows",
        "Operational Dashboards",
        "Automation Accelerators"
      ],
      process: ["Map", "Design", "Build", "Deploy", "Reuse"]
    },
    {
      id: "advisory",
      label: "Advisory",
      icon: Cpu,
      title: "Strategic Digital Advisory",
      subtitle: "Technology Leadership Without CIO Overhead.",
      whatItIs: "Strategic tech leadership helping businesses make better decisions, govern IT effectively, manage vendors, and execute transformation initiatives with confidence.",
      idealFor: "Organizations undergoing growth, modernization, vendor shifts, or major tech investments.",
      outcomes: [
        "Better Tech Decisions",
        "Reduced Project Risk",
        "Stronger Governance",
        "Faster Transformation",
        "Higher Tech ROI"
      ],
      capabilities: [
        "Technology Strategy",
        "Digital Transformation",
        "Fractional CIO Advisory",
        "Vendor Governance",
        "Execution Oversight"
      ],
      process: ["Diagnose", "Align", "Govern", "Execute", "Track"]
    }
  ];

  return (
    <section className="py-24 bg-brand-surface relative border-y border-brand-border/50" id="capabilities">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-display font-semibold mb-4"
          >
            Core Pillars of <br/><span className="text-brand-accent">Precision Engineering.</span>
          </motion.h2>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full max-w-5xl mx-auto">
          <div className="flex justify-center mb-8">
            <TabsList className="grid w-full grid-cols-3 max-w-md h-auto p-1">
              {pillars.map((pillar) => (
                <TabsTrigger 
                  key={pillar.id} 
                  value={pillar.id} 
                  className="py-2 text-xs sm:text-sm font-medium"
                  onMouseEnter={() => setActiveTab(pillar.id)}
                >
                  {pillar.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <TabsContent key={pillar.id} value={pillar.id}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-6 md:p-10 rounded-[20px] bg-brand-surface-low border border-brand-border relative overflow-hidden transition-all duration-300 shadow-xl"
                >
                  <div className="absolute top-0 right-0 w-72 h-72 bg-brand-primary/5 rounded-full blur-[90px] pointer-events-none"></div>
                  
                  {/* Header & Subtitle */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-brand-border/40 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-brand-surface-highest border border-brand-border flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-brand-secondary" />
                      </div>
                      <div>
                        <h3 className="text-xl md:text-2xl font-display font-bold text-white leading-tight">{pillar.title}</h3>
                        <p className="text-brand-accent font-medium text-xs md:text-sm mt-0.5">{pillar.subtitle}</p>
                      </div>
                    </div>
                  </div>

                  {/* Summary & Target */}
                  <div className="grid md:grid-cols-3 gap-6 mb-8 relative z-10">
                    <div className="md:col-span-2 bg-brand-surface-container/30 p-4 rounded-xl border border-brand-border/40">
                      <span className="text-[10px] font-semibold tracking-wider text-brand-secondary eyebrow block mb-1.5">WHAT IT IS</span>
                      <p className="text-brand-text-muted text-sm leading-relaxed">
                        {pillar.whatItIs}
                      </p>
                    </div>
                    <div className="bg-brand-surface-container/60 p-4 rounded-xl border border-brand-border/60">
                      <span className="text-[10px] font-semibold tracking-wider text-brand-secondary eyebrow block mb-1.5">IDEAL FOR</span>
                      <p className="text-white/90 text-xs md:text-sm leading-relaxed">
                        {pillar.idealFor}
                      </p>
                    </div>
                  </div>

                  {/* Grid details */}
                  <div className="grid lg:grid-cols-3 gap-8 relative z-10 items-stretch">
                    {/* Key Business Outcomes */}
                    <div className="bg-brand-surface-container/20 p-5 rounded-xl border border-brand-border/30">
                      <span className="text-[10px] font-semibold tracking-wider text-brand-secondary eyebrow block mb-3">KEY OUTCOMES</span>
                      <ul className="space-y-2">
                        {pillar.outcomes.map((outcome, i) => (
                          <li key={i} className="flex items-center gap-2 text-white/90 text-xs md:text-sm font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary flex-shrink-0" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Core Capabilities */}
                    <div className="bg-brand-surface-container/20 p-5 rounded-xl border border-brand-border/30">
                      <span className="text-[10px] font-semibold tracking-wider text-brand-secondary eyebrow block mb-3">CORE CAPABILITIES</span>
                      <ul className="space-y-2">
                        {pillar.capabilities.map((capability, i) => (
                          <li key={i} className="flex items-center gap-2 text-white/90 text-xs md:text-sm font-medium">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-secondary flex-shrink-0"></div>
                            <span>{capability}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* How We Deliver Flow */}
                    <div className="rounded-xl border border-brand-border bg-brand-surface-container/80 p-5 flex flex-col justify-center items-center relative overflow-hidden">
                      <span className="text-[10px] font-semibold tracking-wider text-brand-secondary eyebrow mb-3 relative z-10">HOW WE DELIVER</span>
                      <div className="relative z-10 flex flex-col items-center gap-1.5 w-full max-w-[240px]">
                        {pillar.process.map((step, idx) => (
                          <div key={step} className="flex flex-col items-center w-full">
                            <div className="w-full py-1.5 px-3 rounded-md bg-brand-surface-low border border-brand-border/80 flex items-center justify-between shadow-sm">
                              <span className="text-[10px] font-mono text-brand-accent">0{idx + 1}</span>
                              <span className="text-xs font-semibold text-white">{step}</span>
                              <div className="w-1.5 h-1.5 rounded-full bg-brand-primary"></div>
                            </div>
                            {idx < pillar.process.length - 1 && (
                              <div className="w-px h-1.5 bg-brand-primary/50"></div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </motion.div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </section>
  );
}
