"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ONBOARD } from "@/lib/onboard";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";

const W = 320;
const H = 280;
const COLS = [60, 160, 260];
const ROWS = [40, 140, 240];
const STONE = 50;

const STONES = PROBLEMS.slice(0, 9).map((problem, i) => ({
  ...problem,
  href: ONBOARD.request(slugOf(problem.title)),
  x: (COLS[i % 3] / W) * 100,
  y: (ROWS[Math.floor(i / 3)] / H) * 100,
  wave: (i % 3) + Math.abs(Math.floor(i / 3) - 1),
}));

const KEYS: Record<string, (i: number) => number> = {
  ArrowRight: (i) => i + 1,
  ArrowDown: (i) => i + 1,
  ArrowLeft: (i) => i - 1,
  ArrowUp: (i) => i - 1,
  Home: () => 0,
  End: () => STONES.length - 1,
};

type Props = {
  cta: ReactNode;
  aside?: ReactNode;
};

export function ServiceStream({ cta, aside }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(0);
  const buttons = useRef<(HTMLAnchorElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, i: number) => {
    const to = KEYS[event.key];
    if (!to) return;
    event.preventDefault();
    const next = (to(i) + STONES.length) % STONES.length;
    setTabStop(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="stream">
      <div className="stream__board">
        <svg className="stream__rails" viewBox="0 0 320 280" aria-hidden="true" focusable="false">
          <path pathLength={1} d="M60 40H260M60 140H260M60 240H260M60 40V240M160 40V240M260 40V240" />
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
              style={{ left: `${stone.x}%`, top: `${stone.y}%`, width: `${(STONE / W) * 100}%`, "--wave": stone.wave } as CSSProperties}
              tabIndex={i === tabStop ? 0 : -1}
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
        {picked !== null ? (
          <>
            <strong key={STONES[picked].title}>{STONES[picked].title}</strong>
            <span>{STONES[picked].description}</span>
          </>
        ) : (
          <strong>Pick what’s slowing you down</strong>
        )}
      </p>
      <div className="stream__end">
        {aside ? <div className="stream__aside">{aside}</div> : null}
        <div className="stream__mouth">
          <div className="stream__cta">{cta}</div>
        </div>
      </div>
    </div>
  );
}
