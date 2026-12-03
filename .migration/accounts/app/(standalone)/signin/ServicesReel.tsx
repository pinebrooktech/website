"use client";

import { useEffect, useState } from "react";

/**
 * The nine services as a row of icons: they rise in one by one, then a spotlight walks along the row, drawing
 * each icon and naming it underneath. Hover or focus takes the spotlight and holds it. Reduced motion gets the
 * finished row, still and named by the first service.
 */

export type Service = { title: string; description: string; icon: string };

const STEP = 2200;

export function ServicesReel({ items }: { items: Service[] }) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(true);
  const count = items.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (held || reduced || count < 2) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % count), STEP);
    return () => window.clearTimeout(timer);
  }, [active, held, reduced, count]);

  const item = items[active];
  return (
    <section className="reel" aria-label="What PineBrook does" onMouseLeave={() => setHeld(false)}>
      <ul className="reel__tiles">
        {items.map((service, index) => (
          <li key={service.title} style={{ ["--i" as string]: index }}>
            <button
              type="button"
              className="reel__tile"
              data-active={index === active}
              aria-label={service.title}
              aria-pressed={index === active}
              onMouseEnter={() => {
                setActive(index);
                setHeld(true);
              }}
              onFocus={() => {
                setActive(index);
                setHeld(true);
              }}
              onBlur={() => setHeld(false)}
              onClick={() => setActive(index)}
            >
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                {service.icon.split(" M").map((part, i) => (
                  <path key={i} d={i ? `M${part}` : part} pathLength={1} />
                ))}
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <p className="reel__caption" aria-live={held || reduced ? "polite" : "off"}>
        <strong key={item.title}>{item.title}</strong>
        <span key={`${item.title}-d`}>{item.description}</span>
      </p>
      <span className="reel__timer" aria-hidden="true">
        <i key={`${active}-${held}`} data-run={!held && !reduced} style={{ animationDuration: `${STEP}ms` }} />
      </span>
    </section>
  );
}
