import Link from "next/link";
import { Reveal } from "./Reveal";

export type CrossNavItem = {
  href: string;
  title: string;
  body: string;
  cta: string;
  /** Outlines the card in blue, used for the contact link. */
  accent?: boolean;
};

/** The "Discover ..." row of three link cards at the foot of each main page. */
export function CrossNav({
  title,
  items,
  tone = "alt",
}: {
  title: string;
  items: CrossNavItem[];
  tone?: "alt" | "page";
}) {
  return (
    <section className={`px-6 py-20 md:py-24 ${tone === "alt" ? "bg-lt-alt" : "bg-lt-surface"}`}>
      <div className="mx-auto max-w-7xl">
        <h2 className="m-0 mb-10 text-center font-display text-2xl font-medium text-lt-ink sm:text-3xl md:text-4xl">{title}</h2>
        <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal as="li" key={it.href} delay={i * 0.08} className="flex">
              <Link
                href={it.href}
                className={`group flex w-full flex-col justify-between rounded-2xl border bg-white p-7 transition-colors duration-200 hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                  it.accent ? "border-brand-primary" : "border-lt-rule"
                }`}
              >
                <div>
                  <h3 className="m-0 mb-2 font-display text-lg font-medium text-lt-ink">{it.title}</h3>
                  <p className="m-0 text-sm leading-relaxed text-lt-muted">{it.body}</p>
                </div>
                <span className="mt-6 inline-block text-sm font-semibold text-lt-link group-hover:underline">{it.cta} →</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
