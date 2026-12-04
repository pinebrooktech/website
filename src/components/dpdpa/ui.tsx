import Link from "next/link";
import { Check } from "lucide-react";
import { Band as UiBand, Card, SectionHeading } from "../ui";
import { CtaButton } from "./Cta";
import { LeadForm } from "./LeadForm";
import { FaqRow } from "./FaqRow";
import { Reveal } from "../Reveal";
import type { FaqItem } from "@/lib/seo/dpdpa";

/*
  Shared building blocks for the /dpdpa pages, built from src/components/ui and the tokens in src/styles/tokens.css.
  Light slate ground, glass cards, numbered ruled lists, and smoked dark glass for the closing band only (D6).
*/

export { SectionHeading, Card };

/** Utility strings for the pages. Colours come from the theme bridge, so they follow whichever theme scope they sit in. */
export const wrap = "max-w-(--wrap) mx-auto";
export const lede = "m-0 text-lg md:text-xl leading-relaxed text-text-muted";
export const body = "m-0 text-base text-text-muted";
export const ruleTop = "border-t-2 border-ink";
export const th = "py-4 text-sm font-medium text-text-muted";

/** Adds the closing full stop a claim heading takes, unless it already ends in punctuation. */
export const stop = (s: string) => (/[.?!:]$/.test(s) ? s : `${s}.`);

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function Page({ children }: { children: React.ReactNode }) {
  return <div className="bg-(image:--backdrop) text-text text-lg leading-relaxed selection:bg-ink selection:text-on-primary">{children}</div>;
}

export function Hero({ title, em, children, side }: { title: string; em: string; children?: React.ReactNode; side?: React.ReactNode }) {
  return (
    <section className="px-(--band-x) pt-40 md:pt-48 pb-16 md:pb-20">
      <div className={`${wrap} flex flex-wrap items-start justify-between gap-12`}>
        <div className="flex-[1_1_520px] min-w-0 flex flex-col gap-8">
          <SectionHeading as="h1" title={title} accent={stop(em)} className="max-w-4xl" />
          {children}
        </div>
        {side}
      </div>
    </section>
  );
}

export function HeroLede({ children }: { children: React.ReactNode }) {
  return <p className="m-0 max-w-[620px] text-xl md:text-[22px] leading-normal text-text-muted">{children}</p>;
}

/** A section of the page: the shared band with its content faded in as it scrolls into view. */
export function Band({
  tone = "page",
  id,
  children,
  className = "",
}: {
  tone?: "page" | "alt";
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <UiBand tone={tone === "alt" ? "alt" : "light"} id={id} className={`scroll-mt-24 ${className}`}>
      <Reveal className="flex flex-col gap-10">{children}</Reveal>
    </UiBand>
  );
}

/** Four small steps joined by a rule, as on the Consulting and Implementation pages. */
export function Steps({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
      {items.map((s, i) => (
        <li key={s.t} className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm text-accent-text tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-auto h-0.5 bg-primary" aria-hidden="true"></span>
          </div>
          <h3 className="m-0 font-display text-[28px] font-medium leading-[1.1] text-ink">{s.t}</h3>
          <p className={body}>{s.d}</p>
        </li>
      ))}
    </ol>
  );
}

/** A ruled list with a number, a title and a description, as under "What we build". */
export function NumberedRows({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className={`list-none m-0 p-0 flex flex-col ${ruleTop}`}>
      {items.map((it, i) => (
        <li key={it.t} className="flex flex-wrap items-baseline gap-x-8 gap-y-2 py-7 border-b border-rule">
          <span className="font-mono text-sm text-accent-text w-8 shrink-0 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="m-0 flex-[1_1_240px] min-w-0 font-display text-[28px] md:text-[32px] font-medium leading-[1.1] text-ink">{it.t}</h3>
          <p className={`${body} flex-[1_1_320px] min-w-0`}>{it.d}</p>
        </li>
      ))}
    </ol>
  );
}

export function CheckRows({ items }: { items: string[] }) {
  return (
    <ul className={`list-none m-0 p-0 flex flex-col ${ruleTop}`}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6 py-6 border-b border-rule text-lg">
          <Check className="w-5 h-5 shrink-0 text-accent-text" strokeWidth={2.25} aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Accordion. Rows open on hover (mouse) or click and tap. Also used by the capabilities and industries pages. */
export function Faq({ title = "Questions", items, id }: { title?: string; items: FaqItem[]; id?: string }) {
  return (
    <UiBand tone="alt" id={id} className="scroll-mt-24" contained={false}>
      <div className="max-w-[820px] mx-auto flex flex-col gap-6">
        <SectionHeading as="h2" size="sub" title={title} />
        <div className="flex flex-col">
          {items.map((it) => (
            <FaqRow key={it.q} q={it.q} a={it.a} />
          ))}
        </div>
      </div>
    </UiBand>
  );
}

/** The closing band: solid navy with the heading and one primary call to action (`primary` is kept for existing callers). */
export function CtaBand({
  lead,
  em,
  tail = "",
  label,
  topic,
  href,
  primary = false,
}: {
  lead: string;
  em: string;
  tail?: string;
  label: string;
  topic?: string;
  href?: string;
  primary?: boolean;
}) {
  return (
    <UiBand tone="dark">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <SectionHeading as="h2" title={lead} accent={`${em}${tail || "."}`} className="flex-[1_1_480px]" />
        <CtaButton label={label} topic={topic} href={href} variant="primary" />
      </div>
    </UiBand>
  );
}

/** Dark closing band with a minimal lead form, used by the sector and role pages. */
export function FormBand({
  lead,
  em,
  note,
  id,
  topic,
  button,
  purpose,
  full,
  sector,
  after,
}: {
  lead: string;
  em: string;
  note?: string;
  id: string;
  topic: string;
  button: string;
  purpose: string;
  full?: boolean;
  sector?: string;
  after?: "workspace" | "readiness";
}) {
  return (
    <UiBand tone="dark">
      <div className="flex flex-wrap items-center justify-between gap-12">
        <div className="flex-[1_1_360px] min-w-0 flex flex-col gap-4">
          <SectionHeading as="h2" title={lead} accent={stop(em)} lead={note} />
        </div>
        <div className="flex-[1_1_460px] min-w-0">
          <LeadForm id={id} topic={topic} button={button} purpose={purpose} full={full} sector={sector} after={after} />
        </div>
      </div>
    </UiBand>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-link font-semibold underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
