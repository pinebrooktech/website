import Link from "next/link";
import { Check } from "lucide-react";
import { CtaButton } from "./Cta";
import { ctaBtn } from "./styles";
import { LeadForm } from "./LeadForm";
import type { FaqItem } from "../../lib/dpdpa";

/*
  Shared building blocks for the /dpdpa pages. Palette is the one set out in DpdpaHub.tsx:
  page #f8fafd, alt band #eaf0f9, rule #d9e2f1, edge #bfcee9, text-2 #374662,
  link #0a55ad, ink #0b1326, action #0066D6, accent on dark #4fc3f0.
*/

export { ctaBtn };
export const serif = "font-[family-name:var(--font-newsreader)] italic font-medium";
export const h2 = "m-0 font-display font-medium text-[36px] md:text-[56px] leading-[1.04] tracking-[-0.02em] text-[#0b1326]";
export const h3 = "m-0 font-display font-medium text-[28px] md:text-[34px] leading-[1.1] text-[#0b1326]";
export const lede = "m-0 text-lg md:text-xl leading-relaxed text-[#374662]";
export const wrap = "max-w-[1200px] mx-auto";
export const card = "bg-white border border-[#d9e2f1] rounded-[20px]";
export const linkCls = "text-[#0a55ad] font-semibold hover:underline underline-offset-4";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function Page({ children }: { children: React.ReactNode }) {
  return <div className="bg-[#f8fafd] text-[#0b1326] text-lg leading-relaxed selection:bg-[#0b1326] selection:text-white">{children}</div>;
}

export function Hero({
  title,
  em,
  children,
  side,
}: {
  title: string;
  em: string;
  children?: React.ReactNode;
  side?: React.ReactNode;
}) {
  return (
    <section className="px-6 md:px-12 pt-40 md:pt-48 pb-16 md:pb-20">
      <div className={`${wrap} flex flex-wrap items-start justify-between gap-12`}>
        <div className="flex-[1_1_520px] min-w-0 flex flex-col gap-8">
          <h1 className="m-0 font-display font-medium text-[44px] sm:text-[60px] lg:text-[84px] leading-[1.02] tracking-[-0.025em]">
            {title} <em className={`${serif} text-[#0066D6]`}>{em}</em>
          </h1>
          {children}
        </div>
        {side}
      </div>
    </section>
  );
}

export function HeroLede({ children }: { children: React.ReactNode }) {
  return <p className="m-0 max-w-[620px] text-xl md:text-[22px] leading-normal text-[#374662]">{children}</p>;
}

export function Band({
  tone = "page",
  id,
  children,
  className = "",
}: {
  tone?: "page" | "alt" | "dark";
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const bg = tone === "alt" ? "bg-[#eaf0f9]" : tone === "dark" ? "bg-[#0b1326]" : "";
  return (
    <section id={id} className={`px-6 md:px-12 py-16 md:py-24 scroll-mt-24 ${bg} ${className}`}>
      <div className={`${wrap} flex flex-col gap-10`}>{children}</div>
    </section>
  );
}

/** Four small steps joined by a rule, as on the Consulting and Implementation pages. */
export function Steps({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
      {items.map((s, i) => (
        <li key={s.t} className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm text-[#0066D6] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-auto h-0.5 bg-[#0066D6]" aria-hidden="true"></span>
          </div>
          <h3 className="m-0 font-display text-[28px] font-medium leading-[1.1]">{s.t}</h3>
          <p className="m-0 text-base text-[#374662]">{s.d}</p>
        </li>
      ))}
    </ol>
  );
}

/** A ruled list with a number, a title and a description, as under "What we build". */
export function NumberedRows({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="list-none m-0 p-0 flex flex-col border-t-2 border-[#0b1326]">
      {items.map((it, i) => (
        <li key={it.t} className="flex flex-wrap items-baseline gap-x-8 gap-y-2 py-7 border-b border-[#d9e2f1]">
          <span className="font-mono text-sm text-[#0066D6] w-8 shrink-0 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="m-0 flex-[1_1_240px] min-w-0 font-display text-[28px] md:text-[32px] font-medium leading-[1.1]">{it.t}</h3>
          <p className="m-0 flex-[1_1_320px] min-w-0 text-base text-[#374662]">{it.d}</p>
        </li>
      ))}
    </ol>
  );
}

export function CheckRows({ items }: { items: string[] }) {
  return (
    <ul className="list-none m-0 p-0 flex flex-col border-t-2 border-[#0b1326]">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6 py-6 border-b border-[#d9e2f1] text-lg">
          <Check className="w-5 h-5 shrink-0 text-[#0066D6]" strokeWidth={2.25} aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Accordion built on details and summary, so it works without scripts. */
export function Faq({ title = "Questions", items, id }: { title?: string; items: FaqItem[]; id?: string }) {
  return (
    <section id={id} className="px-6 md:px-12 py-16 md:py-24 bg-[#eaf0f9] scroll-mt-24">
      <div className="max-w-[820px] mx-auto flex flex-col gap-6">
        <h2 className="m-0 font-display font-medium text-[32px] md:text-[40px] leading-[1.1]">{title}</h2>
        <div className="flex flex-col">
          {items.map((it) => (
            <details key={it.q} className="group border-b border-[#bfcee9] py-5">
              <summary className="cursor-pointer font-display text-[22px] md:text-[26px] font-medium leading-snug marker:text-[#0b1326] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066D6]">
                {it.q}
              </summary>
              <p className="m-0 mt-3 text-base md:text-lg text-[#374662] max-w-[700px]">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBand({ lead, em, tail = "", label, topic }: { lead: string; em: string; tail?: string; label: string; topic: string }) {
  return (
    <section className="px-6 md:px-12 py-16 md:py-24 bg-[#0b1326]">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-8`}>
        <h2 className="m-0 flex-[1_1_480px] font-display font-medium text-[36px] md:text-[56px] leading-[1.04] tracking-[-0.02em] text-white">
          {lead} <em className={`${serif} text-[#4fc3f0]`}>{em}</em>
          {tail}
        </h2>
        <CtaButton label={label} topic={topic} />
      </div>
    </section>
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
}) {
  return (
    <section className="px-6 md:px-12 py-16 md:py-24 bg-[#0b1326]">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-12`}>
        <div className="flex-[1_1_360px] min-w-0 flex flex-col gap-4">
          <h2 className="m-0 font-display font-medium text-[36px] md:text-[56px] leading-[1.04] tracking-[-0.02em] text-white">
            {lead} <em className={`${serif} text-[#4fc3f0]`}>{em}</em>
          </h2>
          {note && <p className="m-0 text-base text-[#c4cfe2]">{note}</p>}
        </div>
        <div className="flex-[1_1_460px] min-w-0">
          <LeadForm id={id} topic={topic} button={button} purpose={purpose} full={full} sector={sector} />
        </div>
      </div>
    </section>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={linkCls}>
      {children}
    </Link>
  );
}
