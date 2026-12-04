"use client";

import { useEffect, useId, useState } from "react";

type Problem = { title: string; icon: string };

const STEP = 1100;
const HOLD = 2600;
const PATH = "M1 1 H5 V3 H1 V5 H5";
const LENGTH = 16;

const rankOf = (index: number) => {
  const row = Math.floor(index / 3);
  const col = index % 3;
  return row * 3 + (row % 2 === 0 ? col : 2 - col);
};

export function ProblemGrid({ items }: { items: Problem[] }) {
  const [done, setDone] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const [reduced, setReduced] = useState(true);
  const mask = useId().replace(/:/g, "");
  const count = items.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced || held !== null) return;
    const timer = window.setTimeout(() => setDone((current) => (current >= count ? 0 : current + 1)), done >= count ? HOLD : STEP);
    return () => window.clearTimeout(timer);
  }, [done, held, reduced, count]);

  const fixed = reduced ? count : done;
  const latest = items.findIndex((_, index) => rankOf(index) === fixed - 1);
  const named = held ?? latest;
  const progress = Math.min(LENGTH, Math.max(0, (fixed - 1) * 2));

  return (
    <section className="pgrid" aria-labelledby={`${mask}-title`} data-complete={fixed >= count}>
      <h2 id={`${mask}-title`} className="pgrid__title">
        We fix <span>these problems</span>
      </h2>
      <div className="pgrid__board">
        <svg className="pgrid__flow" viewBox="0 0 6 6" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="6" height="6">
              <path d={PATH} pathLength={LENGTH} className="pgrid__reveal" style={{ strokeDasharray: `${progress} ${LENGTH}` }} />
            </mask>
          </defs>
          <path d={PATH} className="pgrid__rail" vectorEffect="non-scaling-stroke" />
          <g mask={`url(#${mask})`}>
            <path d={PATH} className="pgrid__line" vectorEffect="non-scaling-stroke" />
            <path d={PATH} className="pgrid__pulse" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <ul className="pgrid__tiles">
          {items.map((item, index) => {
            const rank = rankOf(index);
            const state = rank < fixed ? "fixed" : "open";
            return (
              <li key={item.title}>
                <button
                  type="button"
                  className="pgrid__tile"
                  data-state={state}
                  data-latest={index === latest && !reduced}
                  aria-label={`${item.title}: ${state === "fixed" ? "fixed" : "a problem we fix"}`}
                  onMouseEnter={() => setHeld(index)}
                  onMouseLeave={() => setHeld(null)}
                  onFocus={() => setHeld(index)}
                  onBlur={() => setHeld(null)}
                >
                  <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    {item.icon.split(" M").map((part, i) => (
                      <path key={i} d={i ? `M${part}` : part} pathLength={1} />
                    ))}
                  </svg>
                  <span className="pgrid__badge" aria-hidden="true">
                    {state === "fixed" ? (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5 10 17l9-10" />
                      </svg>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="pgrid__caption" aria-live={held !== null ? "polite" : "off"}>
        {named >= 0 ? (
          <>
            <strong key={items[named].title}>{items[named].title}</strong>
            <span className="pgrid__status" data-state={rankOf(named) < fixed ? "fixed" : "open"}>
              {rankOf(named) < fixed ? "Fixed" : "To fix"}
            </span>
          </>
        ) : (
          <strong>Nine problems. One partner.</strong>
        )}
      </p>
    </section>
  );
}
