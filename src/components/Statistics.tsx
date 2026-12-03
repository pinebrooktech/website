"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { Band } from "./ui";

const stats = [
  { value: "25+", label: "Years of experience" },
  { value: "40%", label: "Cost reduction" },
  { value: "50%", label: "Productivity gain" },
  { value: "98%", label: "SLA compliance" },
  { value: "500+", label: "Target organisations" },
  { value: "12+", label: "Global projects" },
];

function Counter({ value }: { value: string }) {
  const [displayValue, setDisplayValue] = useState("0");
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  useEffect(() => {
    if (!isInView) return;

    const match = value.match(/^(\d+)(.*)$/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const target = parseInt(match[1], 10);
    const suffix = match[2];
    const duration = 2500;
    const startTime = performance.now();

    let animationFrameId: number;

    const updateCount = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing out quad
      const easeProgress = progress * (2 - progress);
      const current = Math.floor(easeProgress * target);

      setDisplayValue(`${current}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCount);
      } else {
        setDisplayValue(value);
      }
    };

    animationFrameId = requestAnimationFrame(updateCount);

    return () => cancelAnimationFrame(animationFrameId);
  }, [value, isInView]);

  return <span ref={ref}>{displayValue}</span>;
}

export function Statistics() {
  return (
    <Band tone="alt" aria-label="PineBrook in numbers" className="py-16 md:py-20">
      <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-10 text-center md:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="flex flex-col-reverse items-center justify-center gap-2"
          >
            <dt className="text-sm leading-5 text-text-muted">{stat.label}</dt>
            <dd className="m-0 font-display text-4xl font-medium leading-none tracking-[-0.025em] text-ink tabular-nums md:text-5xl">
              <Counter value={stat.value} />
            </dd>
          </motion.div>
        ))}
      </dl>
    </Band>
  );
}
