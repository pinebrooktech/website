"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { XCircle, CheckCircle2 } from "lucide-react";
import { Band, Card, GlassPanel, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";

const alternatives = [
  { title: "Large consulting firms", desc: "Prohibitively expensive. Strategy heavy, light on implementation. Slow execution cycles." },
  { title: "Traditional IT vendors", desc: "Junior-heavy regional teams. Weak strategic governance. Poor accountability on outcomes." },
  { title: "Freelancers and contractors", desc: "Limited scale and bandwidth. Inconsistent delivery standards. High turnover risk." },
];

const strengths = [
  { title: "Quality-led cost optimisation", desc: "Reduce operational overheads by 30-40% without compromising delivery quality or speed." },
  { title: "Senior leadership involvement", desc: "Led by veterans with 25+ years of enterprise experience at every touchpoint." },
  { title: "Regional delivery advantage", desc: "Leveraging Uttarakhand's emerging tech ecosystem for sustainable, high-quality talent." },
  { title: "Outcome-based execution", desc: "We don't just deliver slide decks. We engineer and operate solutions for long-term success." },
];

// The marks land one after another when a list scrolls into view: the failures first, then the answers.
function useTicks() {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [armed, setArmed] = useState(false);
  useEffect(() => setArmed(true), []);
  return { ref, "data-ticks": seen ? "on" : armed ? "off" : undefined };
}

const step = (i: number, base = 0) => ({ "--i": i + base }) as CSSProperties;

export function Comparison() {
  const fails = useTicks();
  const wins = useTicks();
  return (
    <Band>
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <Reveal>
            <SectionHeading
              title="Why standard approaches"
              accent="keep failing."
              lead="Organisations often choose between expensive strategy that isn't actionable, or cheap offshore labour that lacks governance. Both lead to stalled transformations."
            />
          </Reveal>

          <ul {...fails} className="m-0 flex list-none flex-col gap-4 p-0">
            {alternatives.map((item, i) => (
              <Reveal as="li" key={item.title} delay={0.1 + i * 0.1}>
                <Card className="flex gap-4">
                  <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-bad" strokeWidth={1.75} aria-hidden="true" style={step(i)} />
                  <div>
                    <h3 className="m-0 font-display text-[17px] font-semibold leading-snug text-ink">{item.title}</h3>
                    <p className="m-0 mt-1 text-[15px] leading-relaxed text-text-muted">{item.desc}</p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={0.1}>
          <GlassPanel>
            <SectionHeading as="h3" title="Enterprise expertise." accent="Practical execution." className="mb-9" />

            <ul {...wins} className="m-0 flex list-none flex-col gap-7 p-0">
              {strengths.map((item, i) => (
                <li key={item.title} className="flex gap-4">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" style={step(i, 3)} />
                  <div>
                    <h4 className="m-0 font-display text-lg font-semibold leading-snug text-ink">{item.title}</h4>
                    <p className="m-0 mt-1 text-[15px] leading-relaxed text-text-muted">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </GlassPanel>
        </Reveal>
      </div>
    </Band>
  );
}
