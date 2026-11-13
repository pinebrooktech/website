"use client";

import { motion, useReducedMotion } from "motion/react";

const tags = { div: motion.div, li: motion.li, article: motion.article } as const;

/** Fades and lifts its content in once, when it scrolls into view. Instant for reduced-motion users. The initial state is the same on server and client so hydration matches. */
export function Reveal({
  as = "div",
  delay = 0,
  className,
  id,
  children,
}: {
  as?: keyof typeof tags;
  delay?: number;
  className?: string;
  id?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const Tag = tags[as];
  return (
    <Tag
      id={id}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </Tag>
  );
}
