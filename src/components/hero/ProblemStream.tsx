"use client";

import { useEffect, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import { ONBOARD } from "@/lib/onboard";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";

const INTERVAL = 6000;
const EXIT = 600;
const VISIBLE = 3;
const ITEMS = PROBLEMS.slice(0, 9).map((problem) => ({
  title: problem.title,
  description: problem.description,
  icon: problem.icon,
  href: ONBOARD.request(slugOf(problem.title)),
}));
const COUNT = ITEMS.length;

type Props = {
  cta: ReactNode;
  aside?: ReactNode;
};

export function ProblemStream({ cta, aside }: Props) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [parked, setParked] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(true);
  const rotating = playing && !held && !reduced && COUNT > 1;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const go = (next: number) => {
    const target = (next + COUNT) % COUNT;
    if (target === index) return;
    if (leaving !== null) setParked(leaving);
    setLeaving(index);
    setIndex(target);
  };

  useEffect(() => {
    if (!rotating) return;
    const next = (index + 1) % COUNT;
    const timer = window.setTimeout(() => {
      setLeaving(index);
      setIndex(next);
    }, INTERVAL);
    return () => window.clearTimeout(timer);
  }, [rotating, index, leaving]);

  useEffect(() => {
    if (leaving === null) return;
    const timer = window.setTimeout(() => {
      setParked(leaving);
      setLeaving(null);
    }, EXIT);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    if (parked === null) return;
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => setParked(null));
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [parked]);

  const release = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false);
  };

  return (
    <div className="stream">
      <section
        className="stream__board"
        aria-roledescription="carousel"
        aria-label="Problems we fix"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={release}
      >
        {ITEMS.map((item, i) => {
          const depth = (i + COUNT - index) % COUNT;
          const state =
            i === leaving
              ? "leaving"
              : i === parked
                ? "parked"
                : depth === 0
                  ? "front"
                  : depth < VISIBLE
                    ? "behind"
                    : "hidden";
          const slot = state === "leaving" ? 0 : state === "parked" || state === "hidden" ? VISIBLE : depth;
          const front = state === "front";
          return (
            <article
              key={item.title}
              className="stream__card"
              data-state={state}
              style={{ "--d": slot } as CSSProperties}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${COUNT}`}
              aria-hidden={!front}
              inert={!front}
            >
              <span className="stream__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d={item.icon} />
                </svg>
              </span>
              <div className="stream__text">
                <p className="stream__title">{item.title}</p>
                <p className="stream__desc">{item.description}</p>
                <a className="stream__link" href={item.href}>
                  Send a request
                </a>
              </div>
            </article>
          );
        })}
      </section>
      <div className="stream__caption">
        <p className="stream__label">Pick what’s slowing you down</p>
        <div className="stream__controls">
          {reduced ? null : (
            <button
              type="button"
              className="stream__play"
              aria-label={playing ? "Pause problems" : "Play problems"}
              onClick={() => setPlaying((value) => !value)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={playing ? "M8 5v14 M16 5v14" : "M7 4.5v15l12-7.5z"} />
              </svg>
            </button>
          )}
          <div className="stream__dots">
            {ITEMS.map((item, i) => (
              <button
                key={item.title}
                type="button"
                className="stream__dot"
                aria-label={`Show ${item.title}, ${i + 1} of ${COUNT}`}
                aria-current={i === index}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </div>
      </div>
      {aside ? <div className="stream__aside">{aside}</div> : null}
      <div className="stream__mouth">
        <div className="stream__cta">{cta}</div>
      </div>
    </div>
  );
}
