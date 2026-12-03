"use client";

import { Bot, Activity, ShieldCheck, TrendingUp, Cpu, Network } from "lucide-react";
import { Band, Card, GlassPanel, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { OrbitingCircles } from "./OrbitingCircles";

const chips = [
  { icon: Bot, label: "Agentic AI" },
  { icon: Activity, label: "Observability platforms" },
  { icon: ShieldCheck, label: "Auto-healing systems" },
  { icon: TrendingUp, label: "Predictive analytics" },
  { icon: Cpu, label: "Process automation" },
  { icon: Network, label: "Operational intelligence" },
];

const stats = [
  { value: "20-30%", label: "Efficiency gain" },
  { value: "30-40%", label: "Cost reduction" },
  { value: "95%", label: "Error reduction" },
  { value: "99.9%", label: "System uptime" },
];

const chipClass = "absolute flex h-16 w-36 cursor-default items-center justify-center text-center";

export function AIProductivity() {
  return (
    <Band tone="alt" id="automation" className="overflow-hidden">
      <div className="grid items-center gap-16 lg:grid-cols-2">
        {/* Left column: orbiting network on larger screens, a vertical flow on phones */}
        <Reveal>
          <GlassPanel padding="none" className="relative flex w-full items-center justify-center overflow-hidden p-6 sm:h-[600px] sm:p-8">
            <div className="relative z-10 hidden h-[500px] w-[500px] scale-[0.75] items-center justify-center overflow-visible sm:flex md:scale-[0.85]">
              <div className="absolute z-20 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-primary p-3 text-center">
                <span className="font-display text-base font-semibold leading-tight text-on-primary">AI automation</span>
              </div>

              <OrbitingCircles radius={135} duration={30} path pathClassName="stroke-slate-400">
                {chips.slice(0, 3).map(({ label }) => (
                  <Card key={label} padding="none" className={`${chipClass} p-2`}>
                    <span className="text-sm font-semibold leading-tight text-ink">{label}</span>
                  </Card>
                ))}
              </OrbitingCircles>

              <OrbitingCircles radius={250} duration={40} reverse path pathClassName="stroke-slate-400">
                {chips.slice(3).map(({ label }) => (
                  <Card key={label} padding="none" className={`${chipClass} p-2`}>
                    <span className="text-sm font-semibold leading-tight text-ink">{label}</span>
                  </Card>
                ))}
              </OrbitingCircles>
            </div>

            <div className="z-10 flex w-full flex-col items-stretch py-4 sm:hidden">
              <div className="mb-8 flex items-center gap-4">
                <div className="flex h-12 w-28 flex-shrink-0 items-center justify-center rounded-full bg-primary text-center">
                  <span className="font-display text-xs font-semibold leading-tight text-on-primary">AI automation</span>
                </div>
                <div className="h-px flex-1 bg-edge" aria-hidden="true" />
              </div>

              <ul className="relative m-0 flex list-none flex-col gap-4 border-l border-edge p-0 pl-6">
                {chips.map(({ icon: Icon, label }) => (
                  <li key={label} className="relative flex items-center">
                    <span className="absolute left-[-24px] h-px w-6 bg-edge" aria-hidden="true" />
                    <span className="absolute left-[-26px] h-1 w-1 rounded-full bg-primary" aria-hidden="true" />
                    <Card padding="none" className="flex w-full items-center gap-3 p-3.5">
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span className="text-sm font-semibold text-ink">{label}</span>
                    </Card>
                  </li>
                ))}
              </ul>
            </div>
          </GlassPanel>
        </Reveal>

        {/* Right column */}
        <div className="flex flex-col gap-8">
          <Reveal>
            <SectionHeading
              title="AI-powered productivity"
              accent="engineering."
              lead="We move beyond basic script automation. By integrating cognitive AI models and self-healing architectures, we engineer operational systems that learn, adapt, and scale dynamically."
            />
          </Reveal>

          <dl className="m-0 grid grid-cols-2 gap-6 border-t border-rule pt-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-sm leading-5 text-text-muted">{stat.label}</dt>
                <dd className="m-0 font-display text-[30px] font-medium leading-none tracking-[-0.02em] text-ink tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Band>
  );
}
