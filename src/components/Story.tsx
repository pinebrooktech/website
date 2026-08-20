"use client";

import { motion } from "motion/react";
import { Mail, Search, Users, Settings, TrendingUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function Story() {
  const leaders = [
    {
      name: "Anoop Singh",
      role: "Founder & CEO",
      bio: "Veteran GCC architect and operational strategist. Deliberately building scalable delivery teams and AI capability centers in regional ecosystems.",
      email: "anoop.singh@pinebrooktechnologies.com"
    },
    {
      name: "Shobhit Tiwari",
      role: "Founder & COO",
      bio: "Oversees regional delivery centers and campus talent pipelines in Uttarakhand, securing strict SLA compliance and operational excellence.",
      email: "shobhit.tiwari@pinebrooktechnologies.com"
    }
  ];

  const blueprintSteps = [
    {
      step: "01",
      tag: "ASSESS",
      title: "We Start With Your Gaps",
      icon: Search,
      desc: "Before any code, we map where your operations lose time, money and control. You get a clear picture of what's blocking growth, not a generic proposal."
    },
    {
      step: "02",
      tag: "BUILD",
      title: "We Build the Team Around It",
      icon: Users,
      desc: "We assemble a dedicated delivery team trained on your tools, standards and workflows. They work as an extension of your team, not a ticket queue."
    },
    {
      step: "03",
      tag: "OPERATE",
      title: "We Run It and Automate It",
      icon: Settings,
      desc: "We take over the day-to-day with clear SLAs, then automate the repetitive work. Fewer manual handoffs, fewer surprises, 98% SLA compliance."
    },
    {
      step: "04",
      tag: "SCALE",
      title: "You Scale Without the Overhead",
      icon: TrendingUp,
      desc: "As demand grows, we add capacity from our Uttarakhand delivery centres. You scale output at 30-40% lower cost without rebuilding the team each time."
    }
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
            <span className="text-white">Mission</span>
          </nav>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white tracking-tight mb-6 max-w-4xl mx-auto leading-tight"
          >
            <span className="bg-gradient-to-r from-white via-brand-accent to-brand-secondary bg-clip-text text-transparent">
              Our Mission
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-brand-text-muted max-w-3xl mx-auto leading-relaxed"
          >
            We transform regional talent into enterprise-ready delivery teams that operate with the reliability, security, and discipline expected by global organizations.
          </motion.p>
        </div>
      </div>
      {/* 2. How We Work — 4 compact operating cards */}
      <div className="relative bg-[#121625] z-10">
        {/* Central Ambient Blueprint Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-brand-primary/10 rounded-full blur-[150px] pointer-events-none z-0" />
        
        <div className="container mx-auto px-6 max-w-7xl py-24 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl md:text-4xl font-display font-semibold text-white mb-6">
              How We Close the Gap
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {blueprintSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ type: "spring", duration: 0.6, delay: idx * 0.1 }}
                  className="relative rounded-2xl bg-brand-surface-container border border-white/10 p-6 flex flex-col gap-4 hover:border-brand-primary/40 transition-colors duration-300 shadow-xl overflow-hidden"
                >
                  <span className="font-mono text-4xl font-extrabold text-white/[0.03] tracking-wider absolute top-3 right-4 select-none pointer-events-none">
                    {step.step}
                  </span>

                  <div className="flex items-center justify-between gap-3 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center relative shrink-0">
                      <Icon className="w-5 h-5 text-brand-secondary z-10" />
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-primary">{step.step}</span>
                  </div>

                  <div className="relative z-10 flex flex-col gap-2 flex-grow">
                    {step.tag ? (
                      <span className="eyebrow text-[10px] sm:text-xs text-brand-secondary tracking-widest">
                        {step.tag}
                      </span>
                    ) : null}
                    <h3 className="text-base md:text-lg font-display font-semibold text-white leading-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-brand-text-muted leading-relaxed">
                      {step.desc}
                    </p>
                  </div>

                  <div className="mt-auto pt-1">
                    <div className="h-0.5 w-10 bg-brand-primary rounded-full" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Impact Message */}
          <div className="mt-12 text-center">
            <p className="text-sm sm:text-base font-medium text-brand-secondary/90 tracking-wide">
            We're more than an IT vendor. We find what's slowing your operations down, then build and run the solution with you.
            </p>
          </div>

        {/* 3. Leadership Section */}
        <div className="border-t border-brand-border/50 pt-24 mt-32 relative">
          {/* Semi-circular glowing light sources from both ends */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-48 h-[400px] rounded-r-full bg-brand-primary/20 blur-[95px] pointer-events-none z-0" />
          <div className="absolute top-1/2 right-0 -translate-y-1/2 w-48 h-[400px] rounded-l-full bg-brand-secondary/15 blur-[95px] pointer-events-none z-0" />
          
          <div className="relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-semibold text-white mb-4">
              PineBrook Leadership
            </h2>
            <p className="text-brand-text-muted text-sm sm:text-base">
              Veteran technology builders and operators guiding our regional capability centers.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {leaders.map((leader, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-[20px] bg-brand-surface-low border border-brand-border flex flex-col h-full hover:scale-[1.01] hover:border-brand-secondary hover:shadow-[0_10px_30px_rgba(90,200,250,0.05)] transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-white leading-none">{leader.name}</h3>
                  <a
                    href={`mailto:${leader.email}`}
                    className="text-brand-text-muted hover:text-white transition-colors p-1"
                    aria-label={`Email ${leader.name}`}
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
                
                <span className="text-xs font-semibold eyebrow text-brand-secondary block mb-4">
                  {leader.role}
                </span>
                
                <p className="text-brand-text-muted text-xs leading-relaxed flex-grow">
                  {leader.bio}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Cross-Navigation Section */}
          <div className="mt-24 pt-16 border-t border-brand-border">
            <div className="text-center mb-10">
              <span className="eyebrow text-xs text-brand-secondary block mb-2">EXPLORE NEXT</span>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-white">
                Discover Our Capabilities &amp; Industry Impact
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
                href="/industries"
                className="p-6 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/50 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <span className="eyebrow text-[10px] text-brand-primary block mb-2">02 / VERTICALS</span>
                  <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                    Industries
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-brand-text-muted leading-relaxed">
                    Dedicated solutions for financial services, healthcare analytics, manufacturing, and pharma logistics.
                  </p>
                </div>
                <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Explore Industries →</span>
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
                    Get in touch to explore team placement, advisory, and custom AI delivery roadmaps.
                  </p>
                </div>
                <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Get in Touch →</span>
              </Link>
            </div>
          </div>
        </div>
        </div>

      </div>
      </div>
    </section>
  );
}
