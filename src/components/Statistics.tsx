"use client";

import { motion } from "motion/react";
import { Band } from "./ui";
import { CountUp } from "./CountUp";

const stats = [
  { value: "25+", label: "Years of experience" },
  { value: "50%", label: "Productivity gain" },
  { value: "500+", label: "Target organisations" },
  { value: "12+", label: "Global projects" },
];

export function Statistics() {
  return (
    <Band tone="alt" aria-label="PineBrook in numbers" className="py-16 md:py-20">
      <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-10 text-center md:grid-cols-4">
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
            <dd className="m-0 font-display text-4xl font-normal leading-none tracking-[-0.025em] text-ink tabular-nums md:text-5xl">
              <CountUp value={stat.value} />
            </dd>
          </motion.div>
        ))}
      </dl>
    </Band>
  );
}
