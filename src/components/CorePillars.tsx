import { Cpu, Layers, Zap } from "lucide-react";
import { Band, GlassPanel, SectionHeading } from "./ui";
import { CrossNav } from "./CrossNav";
import { Reveal } from "./Reveal";

const pillars = [
  {
    id: "advisory",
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
    icon: Layers,
    title: "Global Capability Centre (GCC)",
    subtitle: "Operate Better. Spend Less.",
    whatItIs: "An extension of your technology team with skilled professionals, optimized costs, and enterprise-level governance.",
    idealFor: "Organizations with rising IT costs, fragmented vendors, or operational capacity limits.",
    outcomes: ["30-40% Cost Reduction", "98% SLA Compliance", "Improved Reliability", "Vendor Consolidation", "Skilled Talent Access"],
    capabilities: ["Managed IT and Cloud Ops", "Service Desk and Infra", "Application Support", "Vendor Management", "Governance and Reporting"],
    process: ["Assess", "Transition", "Stabilize", "Optimize", "Automate"],
  },
  {
    id: "productivity",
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

const h3 = "m-0 font-display text-[15px] font-semibold text-ink";
const box = "rounded-2xl border border-rule bg-surface-alt/60 p-5";
const dot = "h-1.5 w-1.5 shrink-0 rounded-full bg-primary";

export function CorePillars() {
  return (
    <>
      <Band id="capabilities" className="pt-36 md:pt-44">
        <SectionHeading
          as="h1"
          title=""
          accent="Capabilities."
          lead="Comprehensive technology advisory, dedicated Global Capability Centres, and AI-driven business productivity engineering."
          className="mb-16"
        />

        <div className="flex flex-col gap-8">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Reveal key={p.id}>
                <GlassPanel as="article" id={p.id} className="scroll-mt-28">
                  <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
                    <header className="lg:col-span-4">
                      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-rule bg-field">
                        <Icon className="h-7 w-7 text-primary" aria-hidden="true" />
                      </div>
                      <h2 className="m-0 font-display text-2xl font-medium leading-tight text-ink md:text-3xl">{p.title}</h2>
                      <p className="m-0 mt-2 font-[family-name:var(--font-accent)] text-lg font-medium italic text-accent-text">{p.subtitle}</p>
                    </header>

                    <div className="lg:col-span-8">
                      <div className="grid gap-5 md:grid-cols-3">
                        <div className={`${box} md:col-span-2`}>
                          <h3 className={h3}>What it is</h3>
                          <p className="m-0 mt-3 text-sm leading-relaxed text-text-muted">{p.whatItIs}</p>
                        </div>
                        <div className={box}>
                          <h3 className={h3}>Ideal for</h3>
                          <p className="m-0 mt-3 text-sm leading-relaxed text-ink">{p.idealFor}</p>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-5 md:grid-cols-3">
                        <div className={box}>
                          <h3 className={h3}>Key outcomes</h3>
                          <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                            {p.outcomes.map((o) => (
                              <li key={o} className="flex items-center gap-2 text-sm font-medium text-ink">
                                <span className={dot} aria-hidden="true" />
                                {o}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className={box}>
                          <h3 className={h3}>Core capabilities</h3>
                          <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                            {p.capabilities.map((c) => (
                              <li key={c} className="flex items-center gap-2 text-sm font-medium text-ink">
                                <span className={dot} aria-hidden="true" />
                                {c}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className={box}>
                          <h3 className={h3}>How we deliver</h3>
                          <ol className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
                            {p.process.map((s, i) => (
                              <li key={s} className="flex items-center gap-3 rounded-lg border border-rule bg-field px-3 py-2">
                                <span className="font-mono text-[10px] text-text-muted">0{i + 1}</span>
                                <span className="text-sm font-semibold text-ink">{s}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassPanel>
              </Reveal>
            );
          })}
        </div>
      </Band>

      <CrossNav
        title="Discover how we"
        accent="execute and deliver."
        items={[
          { href: "/industries", title: "Industries", body: "Tailored operations and AI automation for Healthcare, Financial Services, Manufacturing, and Logistics.", cta: "Explore Industries" },
          { href: "/mission", title: "Our Mission", body: "High altitude talent. Global scale delivery. Learn why we deliberately build in regional hubs.", cta: "Explore Our Mission" },
        ]}
        closing={{ title: "Contact", accent: "PineBrook.", body: "Create your free workspace account, tell us what you need, and a senior partner picks it up within one business day.", topic: "Discovery call" }}
      />
    </>
  );
}
