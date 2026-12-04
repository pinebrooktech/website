import { Band, Card, SectionHeading } from "./ui";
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
      <Band id="mission" className="pb-8 pt-36 md:pb-12 md:pt-44">
        <SectionHeading
          as="h1"
          title="Our"
          accent="Mission."
          lead="We transform regional talent into enterprise-ready delivery teams that operate with the reliability, security, and discipline expected by global organizations."
        />
      </Band>

      <Band tone="alt" id="approach" className="scroll-mt-20">
        <SectionHeading title="How we close" accent="the gap." align="center" className="mb-16" />

        <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, si) => {
            const Icon = s.icon;
            return (
              <Reveal as="li" key={s.tag} delay={si * 0.08} className="flex">
                <Card className="flex w-full flex-col gap-4">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <div className="flex flex-col gap-3">
                    <h3 className="m-0 font-display text-lg font-medium leading-tight text-ink">
                      <span className="block font-mono text-xs font-medium uppercase tracking-wider text-text-muted">0{si + 1} · {s.tag}</span>
                      {s.title}
                    </h3>
                    <p className="m-0 text-sm leading-relaxed text-text-muted">{s.desc}</p>
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </ol>

        <p className="m-0 mx-auto mt-12 max-w-3xl text-center font-[family-name:var(--font-accent)] text-xl font-medium italic leading-relaxed text-accent-text md:text-2xl">
          We&apos;re more than an IT vendor. We find what&apos;s slowing your operations down, then build and run the solution with you.
        </p>
      </Band>

      <Band id="leadership" className="scroll-mt-20">
        <SectionHeading title="PineBrook" accent="leadership." lead="Veteran technology builders and operators guiding our regional capability centers." align="center" className="mb-14" />

        <ul className="m-0 mx-auto grid max-w-3xl list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2">
          {leaders.map((l) => (
            <li key={l.name} className="flex">
              <Card className="flex w-full flex-col">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="m-0 font-display text-lg font-medium leading-none text-ink">{l.name}</h3>
                  <a
                    href={`mailto:${l.email}`}
                    className="ui-focusable inline-flex h-11 w-11 items-center justify-center rounded-lg text-primary transition-colors hover:text-link"
                    aria-label={`Email ${l.name}`}
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
                <span className="mb-4 block font-mono text-xs font-medium uppercase tracking-wider text-text-muted">{l.role}</span>
                <p className="m-0 flex-grow text-sm leading-relaxed text-text-muted">{l.bio}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Band>

      <CrossNav
        title="Discover our capabilities and"
        accent="industry impact."
        items={[
          { href: "/capabilities", title: "Capabilities", body: "Digital Advisory, Global Capability Centre (GCC), and Business Productivity Engineering.", cta: "Explore Capabilities" },
          { href: "/industries", title: "Industries", body: "Dedicated solutions for financial services, healthcare analytics, manufacturing, and pharma logistics.", cta: "Explore Industries" },
        ]}
        closing={{ title: "Contact", accent: "PineBrook.", body: "Open a free workspace account to plan team placement, advisory or a custom AI roadmap with us, and track every reply in one place.", topic: "Discovery call" }}
      />
    </>
  );
}
