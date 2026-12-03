"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DPDPA_DEADLINE } from "@/lib/seo/dpdpa";

const serif = "font-[family-name:var(--font-newsreader)] italic font-medium";
const ctaBtn =
  "inline-flex items-center gap-3 bg-[#0066D6] hover:bg-[#0a55ad] text-white text-lg font-semibold px-7 py-[18px] rounded-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4fc3f0]";
const ghostBtn =
  "inline-flex items-center gap-3 text-white text-lg font-semibold px-7 py-[18px] rounded-[10px] border border-white/30 hover:border-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4fc3f0]";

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
    <section aria-labelledby="dpdpa-band" className="py-24 bg-[#0b1326] text-white">
      <div className="container mx-auto px-6 max-w-7xl flex flex-col gap-14">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div className="flex-[1_1_560px] flex flex-col gap-6">
            <span className="font-mono text-sm tracking-widest text-[#4fc3f0]">DPDPA, 2023</span>
            <h2 id="dpdpa-band" className="m-0 font-display font-medium text-[36px] md:text-[56px] leading-[1.04] tracking-[-0.02em]">
              Core DPDPA duties apply from <em className={`${serif} text-[#4fc3f0]`}>13 May 2027</em>
            </h2>
            <p className="m-0 max-w-[620px] text-lg md:text-xl leading-relaxed text-[#c4cfe2]">
              Map your data, fix the gaps, keep it working. Start with a free readiness assessment.
            </p>
          </div>
          {days !== null && (
            <div className="flex flex-col items-start gap-1">
              <span className="font-display text-[64px] md:text-[88px] leading-none tabular-nums">{days}</span>
              <span className="text-base text-[#c4cfe2]">days left</span>
            </div>
          )}
        </div>

        <ul className="list-none m-0 p-0 grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((it, i) => (
            <li key={it.t}>
              <Link
                href={it.href}
                className="group h-full flex flex-col gap-3 border-t-2 border-[#4fc3f0]/40 hover:border-[#4fc3f0] pt-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4fc3f0]"
              >
                <span className="font-mono text-sm text-[#4fc3f0] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-2xl md:text-[28px] leading-tight">{it.t}</span>
                <span className="text-base text-[#c4cfe2]">{it.d}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-4">
          <Link href="/dpdpa/readiness" className={ctaBtn}>
            Take the readiness assessment <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
          <Link href="/dpdpa" className={ghostBtn}>
            DPDPA services
          </Link>
        </div>
      </div>
    </section>
  );
}
