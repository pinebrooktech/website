"use client";

import { useEffect, useState } from "react";
import "./site.css";

// The quotes' wording is written by PineBrook, not supplied by the clients. Keep each to three lines: the card clips the rest.
// Add another client here and it joins the carousel.
const TESTIMONIALS = [
  {
    quote: "PineBrook ran a full DPDPA check across our hospital and fixed the gaps in our Hospital Information System. Patient data is now protected.",
    name: "Uttara Care Hospital",
    role: "Pauri · DPDPA compliance",
    initials: "UC",
  },
  {
    quote: "PineBrook built our website with full compliance in place from the start, so we launched without a legal worry.",
    name: "ISSA Foundation",
    role: "issafoundation.co.in",
    href: "https://issafoundation.co.in",
    initials: "IF",
  },
];

const INTERVAL = 7000;

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const count = TESTIMONIALS.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reduced || count < 2) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % count), INTERVAL);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduced, count]);

  const go = (next: number) => setIndex((next + count) % count);

  return (
    <section
      className="testimonials"
      aria-roledescription="carousel"
      aria-label="What PineBrook's customers say"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(index + 1);
        if (event.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div className="testimonials__viewport">
        <div className="testimonials__track" style={{ transform: `translateX(-${index * 100}%)` }} aria-live={paused || reduced ? "polite" : "off"}>
          {TESTIMONIALS.map((item, i) => (
            <div key={item.name} className="testimonials__slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} aria-hidden={i !== index} inert={i !== index}>
              <figure>
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption>
                  <span className="testimonials__avatar" aria-hidden="true">
                    {item.initials}
                  </span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>
                      {"href" in item ? (
                        <a href={item.href} target="_blank" rel="noopener noreferrer">
                          {item.role}
                        </a>
                      ) : (
                        item.role
                      )}
                    </small>
                  </span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
      {count > 1 ? (
        <div className="testimonials__controls">
          <button type="button" className="testimonials__arrow" onClick={() => go(index - 1)} aria-label="Previous testimonial">
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <div className="testimonials__dots">
            {TESTIMONIALS.map((item, i) => (
              <button key={item.name} type="button" className="testimonials__dot" aria-label={`Show testimonial ${i + 1}`} aria-current={i === index} onClick={() => go(i)} />
            ))}
          </div>
          <button type="button" className="testimonials__arrow" onClick={() => go(index + 1)} aria-label="Next testimonial">
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      ) : null}
    </section>
  );
}
