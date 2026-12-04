"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ONBOARD } from "@/lib/onboard";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";

// The board is drawn in viewBox units. A stream enters on the left, runs through
// the nine problems row by row (turning at each end, like a brook), and leaves the
// board on the right of the bottom row, where it runs on into the call to action.
const W = 320;
const H = 280;
const COLS = [60, 160, 260];
const ROWS = [40, 140, 240];
const STONE = 50;
const LEAD = COLS[0];
const TAIL = W - COLS[2];
const STRAIGHT = 100;
const BEND = Math.PI * 50;
const PATH = `M0 ${ROWS[0]} H${COLS[2]} A50 50 0 0 1 ${COLS[2]} ${ROWS[1]} H${COLS[0]} A50 50 0 0 0 ${COLS[0]} ${ROWS[2]} H${W}`;
const LENGTH = LEAD + STRAIGHT * 6 + BEND * 2 + TAIL;
// viewBox units per second.
const SPEED = 190 / 1.5;
const DELAY = 700;
// The run from the edge of the board to the button, in ms.
const OUTFLOW = 900;

const STONES = PROBLEMS.slice(0, 9).map((problem, i) => {
  const row = Math.floor(i / 3);
  const step = i % 3;
  const col = row % 2 === 0 ? step : 2 - step;
  return {
    ...problem,
    href: ONBOARD.request(slugOf(problem.title)),
    x: (COLS[col] / W) * 100,
    y: (ROWS[row] / H) * 100,
    at: LEAD + STRAIGHT * (i - row) + BEND * row,
  };
});

const KEYS: Record<string, (i: number) => number> = {
  ArrowRight: (i) => i + 1,
  ArrowDown: (i) => i + 1,
  ArrowLeft: (i) => i - 1,
  ArrowUp: (i) => i - 1,
  Home: () => 0,
  End: () => STONES.length - 1,
};

type Stage = "run" | "outflow" | "arrived";

type Props = {
  /** The action the stream runs into; it lights up when the stream reaches it. */
  cta: ReactNode;
  /** Shown beside the board, above the action. */
  aside?: ReactNode;
  /** Shown under the action. */
  foot?: ReactNode;
  className?: string;
};

export function ServiceStream({ cta, aside, foot, className }: Props) {
  const [fixed, setFixed] = useState(0);
  const [flowing, setFlowing] = useState(false);
  const [stage, setStage] = useState<Stage>("run");
  const [picked, setPicked] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(0);
  const buttons = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlowing(true);
      setFixed(STONES.length);
      setStage("arrived");
      return;
    }
    const reach = DELAY + (LENGTH / SPEED) * 1000;
    const timers = [
      window.setTimeout(() => setFlowing(true), DELAY),
      window.setTimeout(() => setStage("outflow"), reach),
      window.setTimeout(() => setStage("arrived"), reach + OUTFLOW),
    ];
    STONES.forEach((stone, i) => {
      timers.push(window.setTimeout(() => setFixed(i + 1), DELAY + (stone.at / SPEED) * 1000));
    });
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // Each stone opens its request form in the app (sign-in first, then back to it).
  // One tab stop for the nine stones; the arrow keys move along the stream.
  const onKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, i: number) => {
    const to = KEYS[event.key];
    if (!to) return;
    event.preventDefault();
    const next = (to(i) + STONES.length) % STONES.length;
    setTabStop(next);
    buttons.current[next]?.focus();
  };

  const done = fixed >= STONES.length;
  const current = picked ?? (fixed > 0 && !done ? fixed - 1 : null);

  return (
    <div
      className={`stream ${className ?? ""}`}
      data-stage={stage}
      style={{ "--stream-outflow": `${OUTFLOW}ms` } as CSSProperties}
    >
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
        <div className="stream__stones" role="toolbar" aria-label="Problems we fix">
          {STONES.map((stone, i) => (
            <a
              key={stone.title}
              ref={(node) => {
                buttons.current[i] = node;
              }}
              href={stone.href}
              className="stream__stone"
              style={{ left: `${stone.x}%`, top: `${stone.y}%`, width: `${(STONE / W) * 100}%` }}
              tabIndex={i === tabStop ? 0 : -1}
              data-fixed={i < fixed}
              data-latest={!done && i === fixed - 1}
              data-picked={picked === i}
              aria-label={`Send a request about ${stone.title}`}
              onMouseEnter={() => setPicked(i)}
              onMouseLeave={() => setPicked(null)}
              onFocus={() => {
                setPicked(i);
                setTabStop(i);
              }}
              onBlur={() => setPicked(null)}
              onKeyDown={(event) => onKeyDown(event, i)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={stone.icon} />
              </svg>
            </a>
          ))}
        </div>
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
            <span>{done ? "Select one to send us a request about it." : " "}</span>
          </>
        )}
      </p>
      <div className="stream__end">
        {aside ? <div className="stream__aside">{aside}</div> : null}
        <div className="stream__mouth">
          <span className="stream__outflow" aria-hidden="true" />
          <div className="stream__cta">{cta}</div>
        </div>
      </div>
      {foot ? <div className="stream__foot">{foot}</div> : null}
    </div>
  );
}
