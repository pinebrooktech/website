"use client";

import { useEffect, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import { ONBOARD } from "@/lib/onboard";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";
import { TESTIMONIALS } from "@/lib/testimonials";

const INTERVAL = 6000;
const EXIT = 600;
const VISIBLE = 3;
const COUNT = TESTIMONIALS.length;

const PROBLEM_LINKS = PROBLEMS.slice(0, 9).map((problem) => ({
  title: problem.title,
  href: ONBOARD.request(slugOf(problem.title)),
}));

type Props = {
  cta: ReactNode;
  aside?: ReactNode;
};

export function TestimonialStream({ cta, aside }: Props) {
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
        aria-label="What clients say"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={release}
      >
        {TESTIMONIALS.map((voice, i) => {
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
          return (
            <figure
              key={voice.name}
              className="stream__card"
              data-state={state}
              style={{ "--d": slot } as CSSProperties}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${COUNT}`}
              aria-hidden={state !== "front"}
              inert={state !== "front"}
            >
              <blockquote>
                <p>{voice.quote}</p>
              </blockquote>
              <figcaption>
                <strong>{voice.name}</strong>
                <span>{voice.place ?? voice.role}</span>
              </figcaption>
            </figure>
          );
        })}
      </section>
      <div className="stream__caption">
        {reduced ? null : (
          <button
            type="button"
            className="stream__play"
            aria-label={playing ? "Pause testimonials" : "Play testimonials"}
            onClick={() => setPlaying((value) => !value)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? "M8 5v14 M16 5v14" : "M7 4.5v15l12-7.5z"} />
            </svg>
          </button>
        )}
        <div className="stream__dots">
          {TESTIMONIALS.map((voice, i) => (
            <button
              key={voice.name}
              type="button"
              className="stream__dot"
              aria-label={`Show testimonial ${i + 1} of ${COUNT}, ${voice.name}`}
              aria-current={i === index}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
      {aside ? <div className="stream__aside">{aside}</div> : null}
      <div className="stream__mouth">
        <div className="stream__cta">{cta}</div>
        <nav className="stream__problems" aria-label="Problems we fix">
          <p>Pick what’s slowing you down</p>
          <ul>
            {PROBLEM_LINKS.map((link) => (
              <li key={link.title}>
                <a href={link.href}>{link.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
