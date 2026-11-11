import { Mail, Search, Users, Settings, TrendingUp } from "lucide-react";
import { CrossNav } from "./CrossNav";
import { Reveal } from "./Reveal";

const leaders = [
  {
    name: "Anoop Singh",
    role: "Founder and CEO",
    bio: "Veteran GCC architect and operational strategist. Deliberately building scalable delivery teams and AI capability centers in regional ecosystems.",
    email: "anoop.singh@pinebrooktechnologies.com",
  },
  {
    name: "Shobhit Tiwari",
    role: "Founder and COO",
    bio: "Oversees regional delivery centers and campus talent pipelines in Uttarakhand, securing strict SLA compliance and operational excellence.",
    email: "shobhit.tiwari@pinebrooktechnologies.com",
  },
];

const steps = [
  { tag: "Assess", title: "We Start With Your Gaps", icon: Search, desc: "Before any code, we map where your operations lose time, money and control. You get a clear picture of what's blocking growth, not a generic proposal." },
  { tag: "Build", title: "We Build the Team", icon: Users, desc: "We assemble a dedicated delivery team trained on your tools, standards and workflows. They work as an extension of your team, not a ticket queue." },
  { tag: "Operate", title: "We Run It and Automate It", icon: Settings, desc: "We take over the day-to-day with clear SLAs, then automate the repetitive work. Fewer manual handoffs, fewer surprises, 98% SLA compliance." },
  { tag: "Scale", title: "You Scale Without Overhead", icon: TrendingUp, desc: "As demand grows, we add capacity from our Uttarakhand delivery centres. You scale output at 30-40% lower cost without rebuilding the team each time." },
];

export function Story() {
  return (
    <>
      <section id="mission">
        {/* Hero */}
        <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-[url('/images/himalayas.jpg')] bg-cover bg-center" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-black/30" aria-hidden="true" />
          <div className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-32 text-center">
            <h1 className="m-0 mx-auto mb-6 max-w-4xl font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">Our Mission</h1>
            <p className="m-0 mx-auto max-w-3xl text-lg leading-relaxed text-white md:text-xl">
              We transform regional talent into enterprise-ready delivery teams that operate with the reliability, security, and discipline expected by global organizations.
            </p>
          </div>
        </div>

        {/* How we work */}
        <div id="approach" className="scroll-mt-20 bg-lt-surface px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <h2 className="m-0 mb-16 text-center font-display text-3xl font-medium text-lt-ink md:text-5xl">
              How we close <span className="text-brand-primary">the gap</span>
            </h2>

            <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, si) => {
                const Icon = s.icon;
                return (
                  <Reveal as="li" key={s.tag} delay={si * 0.08} className="flex flex-col gap-4 rounded-2xl border border-lt-rule bg-white p-6">
                    <Icon className="h-6 w-6 text-brand-primary" aria-hidden="true" />
                    <div className="flex flex-col gap-3">
                      <h3 className="m-0 font-display text-lg font-medium leading-tight text-lt-ink">
                        <span className="block text-lt-link">{s.tag}.</span>
                        {s.title}
                      </h3>
                      <p className="m-0 text-sm leading-relaxed text-lt-muted">{s.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </ol>

            <p className="m-0 mx-auto mt-12 max-w-3xl text-center font-[family-name:var(--font-newsreader)] text-xl font-medium italic leading-relaxed text-lt-link md:text-2xl">
              We&apos;re more than an IT vendor. We find what&apos;s slowing your operations down, then build and run the solution with you.
            </p>
          </div>
        </div>

        {/* Leadership */}
        <div id="leadership" className="scroll-mt-20 bg-lt-ink px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <h2 className="m-0 mb-4 font-display text-3xl font-medium text-white md:text-5xl">PineBrook leadership</h2>
              <p className="m-0 text-base text-white">Veteran technology builders and operators guiding our regional capability centers.</p>
            </div>

            <ul className="m-0 mx-auto grid max-w-3xl list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2">
              {leaders.map((l) => (
                <li key={l.name} className="flex flex-col rounded-[20px] bg-white p-6">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="m-0 font-display text-lg font-medium leading-none text-lt-ink">{l.name}</h3>
                    <a
                      href={`mailto:${l.email}`}
                      className="rounded p-1 text-brand-primary transition-colors hover:text-lt-link focus-visible:outline-2 focus-visible:outline-brand-primary"
                      aria-label={`Email ${l.name}`}
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                  <span className="mb-4 block text-xs font-semibold uppercase tracking-wider text-lt-link">{l.role}</span>
                  <p className="m-0 flex-grow text-sm leading-relaxed text-lt-muted">{l.bio}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CrossNav
        tone="page"
        title="Discover our capabilities and industry impact"
        items={[
          { href: "/capabilities", title: "Capabilities", body: "Digital Advisory, Global Capability Centre (GCC), and Business Productivity Engineering.", cta: "Explore Capabilities" },
          { href: "/industries", title: "Industries", body: "Dedicated solutions for financial services, healthcare analytics, manufacturing, and pharma logistics.", cta: "Explore Industries" },
          { href: "/contact", title: "Contact PineBrook", body: "Get in touch to explore team placement, advisory, and custom AI delivery roadmaps.", cta: "Get in Touch", accent: true },
        ]}
      />
    </>
  );
}
