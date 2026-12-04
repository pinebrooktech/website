"use client";

import { useEffect, useState } from "react";
import { Band, Button, Card, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { DPDPA_DEADLINE } from "@/lib/seo/dpdpa";
import { ONBOARD } from "@/lib/onboard";

const items = [
  { t: "Readiness assessment", d: "Score ten areas of the Act and get a 90-day roadmap.", href: "/dpdpa/readiness" },
  { t: "Implementation", d: "Consent, rights requests, retention and vendor controls, built in.", href: "/dpdpa/services/implementation" },
  { t: "Governance", d: "DPO support, breach runbooks and ongoing reviews.", href: "/dpdpa/services/governance" },
];

export function DpdpaBand() {
  // Computed after mount: the site is statically exported, so a build-time count would go stale.
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    setDays(Math.max(0, Math.ceil((DPDPA_DEADLINE.getTime() - Date.now()) / 864e5)));
  }, []);

  return (
    <Band aria-labelledby="dpdpa-band">
      <div className="flex flex-col gap-14">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <Reveal className="flex-[1_1_560px]">
            <div id="dpdpa-band">
              <SectionHeading
                eyebrow="DPDPA, 2023"
                title="Core DPDPA duties apply from"
                accent="13 May 2027."
                lead="Find out what personal data you hold, close the gaps, and stay compliant. Start with a free readiness check."
              />
            </div>
          </Reveal>
          {days !== null && (
            <div className="flex flex-col items-start gap-1">
              <span className="font-display text-[64px] font-medium leading-none tracking-[-0.025em] text-ink tabular-nums md:text-[88px]">{days}</span>
              <span className="text-base text-text-muted">days left</span>
            </div>
          )}
        </div>

        <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal as="li" key={it.t} delay={i * 0.08} className="flex">
              <Card as="a" href={it.href} interactive className="flex w-full flex-col gap-3 no-underline">
                <span className="font-mono text-sm tabular-nums text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-2xl leading-tight text-ink md:text-[28px]">{it.t}</span>
                <span className="text-base text-text-muted">{it.d}</span>
              </Card>
            </Reveal>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-4">
          <Button href={ONBOARD.readiness} size="lg" variant="primary">
            Start the Readiness Check
          </Button>
          <Button href="/dpdpa" size="lg" variant="secondary">
            Our Offerings
          </Button>
        </div>
      </div>
    </Band>
  );
}
