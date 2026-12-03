"use client";

import { useEffect, useState } from "react";

/**
 * A looping picture of what is inside, so the page explains itself without words: a website address
 * is typed, scanned, scored, and each area of the Act lands as in place, partly or needs work.
 * Decorative only (aria-hidden); reduced motion gets the finished frame and no loop.
 */

const SITE = "yourwebsite.in";
const SCORE = 82;
const AREAS = [
  { name: "Notice", tone: "ok" },
  { name: "Consent", tone: "warn" },
  { name: "Rights", tone: "ok" },
  { name: "Security", tone: "ok" },
  { name: "Children", tone: "bad" },
] as const;

// One tick is 120 ms; a loop is 100 ticks.
const TICK = 120;
const LOOP = 100;
const TYPE_AT = 2;
const SCAN_AT = 18;
const SCORE_AT = 40;
const ROW_AT = 44;
const ROW_GAP = 5;
const DONE_AT = 72;
const FINAL = DONE_AT + 1;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function Preview() {
  const [t, setT] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) {
      setT(FINAL);
      return;
    }
    const timer = window.setInterval(() => setT((current) => (current + 1) % LOOP), TICK);
    return () => window.clearInterval(timer);
  }, []);

  const typed = SITE.slice(0, Math.max(0, Math.min(SITE.length, t - TYPE_AT)));
  const scan = clamp((t - SCAN_AT) / 22);
  const score = clamp((t - SCORE_AT) / 10);
  const shown = Math.round(SCORE * score);
  const stage = t < SCAN_AT ? "type" : t < SCORE_AT ? "scan" : t < DONE_AT ? "score" : "done";

  return (
    <div className="preview" aria-hidden="true" data-stage={stage}>
      <div className="preview__bar">
        <span className="preview__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="preview__url">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span>{typed}</span>
          <b className="preview__caret" data-on={t < SCAN_AT} />
        </span>
        <span className="preview__go" data-busy={stage === "scan"}>
          Scan
        </span>
      </div>
      <div className="preview__progress">
        <span style={{ width: `${scan * 100}%`, opacity: stage === "scan" ? 1 : 0 }} />
      </div>
      <div className="preview__body">
        <div className="preview__score">
          <svg viewBox="0 0 100 100" width="132" height="132">
            <circle cx="50" cy="50" r={RADIUS} className="preview__track" />
            <circle
              cx="50"
              cy="50"
              r={RADIUS}
              className="preview__arc"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - (SCORE / 100) * score)}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <span className="preview__num">
            <strong>{shown}</strong>
            <small>/ 100</small>
          </span>
        </div>
        <ul className="preview__rows">
          {AREAS.map((area, index) => {
            const on = t >= ROW_AT + index * ROW_GAP;
            return (
              <li key={area.name} data-on={on} data-tone={area.tone}>
                <span className="preview__dot" />
                <span className="preview__name">{area.name}</span>
                <span className="preview__bar-fill">
                  <span />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="preview__foot" data-on={t >= DONE_AT}>
        <span className="preview__chip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 5 5L20 7" />
          </svg>
          Report ready
        </span>
        <span className="preview__chip preview__chip--ghost">Get it fixed</span>
      </div>
    </div>
  );
}
