"use client";

import { useEffect, useState, type FocusEvent } from "react";
import type { Testimonial } from "@/lib/testimonials";

const INTERVAL = 8000;

type Props = {
  voices: Testimonial[];
  /** Wait before the first slide moves, in ms, so it does not compete with other motion on load. */
  delay?: number;
};

export function VoiceCarousel({ voices, delay = INTERVAL }: Props) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [moved, setMoved] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(true);
  const count = voices.length;
  const rotating = playing && !held && !reduced && count > 1;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const go = (next: number) => {
    const target = (next + count) % count;
    if (target === index) return;
    setLeaving(index);
    setIndex(target);
    setMoved(true);
  };

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => {
      setLeaving(index);
      setIndex((index + 1) % count);
      setMoved(true);
    }, moved ? INTERVAL : delay);
    return () => window.clearTimeout(timer);
  }, [rotating, index, count, moved, delay]);

  const release = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false);
  };

  return (
    <section
      className="voices"
      aria-roledescription="carousel"
      aria-label="What clients say"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={release}
    >
      <div className="voices__slides" aria-live={rotating ? "off" : "polite"}>
        {voices.map((voice, i) => (
          <figure
            key={voice.name}
            className="voices__slide"
            data-state={i === index ? "active" : i === leaving ? "leaving" : "waiting"}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            inert={i !== index}
          >
            <blockquote>
              <p>{voice.quote}</p>
            </blockquote>
            <figcaption>
              <strong>{voice.name}</strong>
              <span>{voice.place ?? voice.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {count > 1 ? (
        <div className="voices__controls">
          {reduced ? null : (
            <button
              type="button"
              className="voices__play"
              aria-label={playing ? "Pause testimonials" : "Play testimonials"}
              onClick={() => setPlaying((value) => !value)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={playing ? "M8 5v14 M16 5v14" : "M7 4.5v15l12-7.5z"} />
              </svg>
            </button>
          )}
          {voices.map((voice, i) => (
            <button
              key={voice.name}
              type="button"
              className="voices__dot"
              aria-label={`Show testimonial ${i + 1} of ${count}, ${voice.name}`}
              aria-current={i === index}
              onClick={() => go(i)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
