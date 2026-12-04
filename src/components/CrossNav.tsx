"use client";

import Link from "next/link";
import { Band, Button, Card, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { useInquiryModal } from "../contexts/InquiryModalContext";

export type CrossNavItem = {
  href: string;
  title: string;
  body: string;
  cta: string;
};

export type CrossNavClosing = {
  title: string;
  accent: string;
  body: string;
  /** Topic preset for the shared inquiry dialog. */
  topic?: string;
};

/**
 * The "Discover ..." row of link cards at the foot of each main page. With `closing`, a smoked-glass closing band follows
 * it, holding the page's Get in Touch button (secondary, as everywhere outside the header) (it opens the shared inquiry dialog).
 */
export function CrossNav({
  title,
  accent,
  items,
  closing,
}: {
  title: string;
  accent?: string;
  items: CrossNavItem[];
  closing?: CrossNavClosing;
}) {
  const { openModal } = useInquiryModal();
  return (
    <>
      <Band tone="alt">
        <SectionHeading size="sub" title={title} accent={accent} align="center" className="mb-10" />
        <ul className={`m-0 mx-auto grid list-none grid-cols-1 gap-6 p-0 ${items.length > 2 ? "md:grid-cols-3" : "max-w-4xl md:grid-cols-2"}`}>
          {items.map((it, i) => (
            <Reveal as="li" key={it.href} delay={i * 0.08} className="flex">
              <Card as={Link} href={it.href} interactive className="group flex w-full flex-col justify-between no-underline">
                <div>
                  <h3 className="m-0 mb-2 font-display text-lg font-medium text-ink">{it.title}</h3>
                  <p className="m-0 text-sm leading-relaxed text-text-muted">{it.body}</p>
                </div>
                <span className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-link group-hover:underline">{it.cta} →</span>
              </Card>
            </Reveal>
          ))}
        </ul>
      </Band>
      {closing ? (
        <Band tone="dark">
          <div className="flex flex-col items-center gap-8 text-center">
            <SectionHeading size="section" title={closing.title} accent={closing.accent} lead={closing.body} align="center" />
            <Button size="lg" variant="secondary" onClick={() => openModal(closing.topic)}>Get in Touch</Button>
          </div>
        </Band>
      ) : null}
    </>
  );
}
