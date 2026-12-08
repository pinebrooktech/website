"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

const NUMBER = /\d+(?:\.\d+)?/g;

// Counts every number in a value such as "25+", "20-30%" or "99.9%" up from zero when it scrolls into view.
// The page is served with the final value, so it reads correctly without scripts and with reduced motion.
export function CountUp({ value, duration = 2200 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  // null shows the final value; 0 to 1 is the run.
  const [run, setRun] = useState<number | null>(null);

  useEffect(() => {
    if (!reduce) setRun(0);
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      if (progress < 1) {
        setRun(progress);
        frame = requestAnimationFrame(tick);
      } else {
        setRun(null);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce, duration]);

  const shown =
    run === null
      ? value
      : value.replace(NUMBER, (token) => {
          const eased = run * (2 - run);
          const places = token.includes(".") ? token.split(".")[1].length : 0;
          const current = parseFloat(token) * eased;
          return places ? current.toFixed(places) : String(Math.floor(current));
        });

  return (
    <span ref={ref}>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
