"use client";

import { useEffect, useState } from "react";
import { PROBLEMS } from "@/lib/services/catalogue";

// The board is drawn in viewBox units. A stream enters on the left, runs through
// the nine problems row by row (turning at each end, like a brook), and leaves on the right.
const W = 320;
const H = 280;
const COLS = [60, 160, 260];
const ROWS = [40, 140, 240];
const STONE = 50;
const LEAD = 60;
const OUTFLOW = 420;
const STRAIGHT = 100;
const BEND = Math.PI * 50;
const PATH = `M0 ${ROWS[0]} H${COLS[2]} A50 50 0 0 1 ${COLS[2]} ${ROWS[1]} H${COLS[0]} A50 50 0 0 0 ${COLS[0]} ${ROWS[2]} H${W + OUTFLOW - LEAD}`;
const LENGTH = LEAD + OUTFLOW + STRAIGHT * 6 + BEND * 2;
const SPEED = 190;
const DELAY = 700;

const STONES = PROBLEMS.slice(0, 9).map((problem, i) => {
  const row = Math.floor(i / 3);
  const step = i % 3;
  const col = row % 2 === 0 ? step : 2 - step;
  return {
    ...problem,
    x: (COLS[col] / W) * 100,
    y: (ROWS[row] / H) * 100,
    at: LEAD + STRAIGHT * (i - row) + BEND * row,
  };
});

export function ServiceStream({ className }: { className?: string }) {
  const [fixed, setFixed] = useState(0);
  const [flowing, setFlowing] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlowing(true);
      setFixed(STONES.length);
      return;
    }
    const timers = [window.setTimeout(() => setFlowing(true), DELAY)];
    STONES.forEach((stone, i) => {
      timers.push(window.setTimeout(() => setFixed(i + 1), DELAY + (stone.at / SPEED) * 1000));
    });
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const done = fixed >= STONES.length;
  const current = picked ?? (fixed > 0 && !done ? fixed - 1 : null);

  return (
    <div className={`stream ${className ?? ""}`} data-done={done}>
      <div className="stream__board">
        <svg className="stream__svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <path d={PATH} className="stream__bed" />
          <path
            d={PATH}
            className="stream__current"
            style={{
              strokeDasharray: LENGTH,
              strokeDashoffset: flowing ? 0 : LENGTH,
              transitionDuration: `${LENGTH / SPEED}s`,
            }}
          />
        </svg>
        <ul className="stream__stones">
          {STONES.map((stone, i) => (
            <li key={stone.title} style={{ left: `${stone.x}%`, top: `${stone.y}%`, width: `${(STONE / W) * 100}%` }}>
              <button
                type="button"
                className="stream__stone"
                data-fixed={i < fixed}
                data-latest={!done && i === fixed - 1}
                data-picked={picked === i}
                aria-label={`${stone.title}. ${stone.description}`}
                onMouseEnter={() => setPicked(i)}
                onMouseLeave={() => setPicked(null)}
                onFocus={() => setPicked(i)}
                onBlur={() => setPicked(null)}
                onClick={() => setPicked(i)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={stone.icon} />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="stream__caption" aria-live={picked !== null ? "polite" : "off"}>
        {current !== null ? (
          <>
            <strong key={STONES[current].title}>{STONES[current].title}</strong>
            <span>{picked !== null ? STONES[current].description : "Fixed"}</span>
          </>
        ) : (
          <>
            <strong>Nine problems. One partner.</strong>
            <span>{done ? "Select one to see what changes." : "\u00a0"}</span>
          </>
        )}
      </p>
    </div>
  );
}
