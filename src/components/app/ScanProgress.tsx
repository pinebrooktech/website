"use client";

import { useEffect, useRef, useState } from "react";

export function ScanProgress({ target, ceiling, state }: { target: number; ceiling: number; state: "queued" | "running" | "failed" | "done" }) {
  const [shown, setShown] = useState(0);
  const latest = useRef({ target, ceiling, state });
  latest.current = { target, ceiling, state };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return;
    }
    const timer = window.setInterval(() => {
      setShown((current) => {
        const { target: goal, ceiling: limit, state: now } = latest.current;
        if (current < goal) return Math.min(goal, current + Math.max(0.25, (goal - current) * 0.12));
        if (now === "running" && current < limit) return Math.min(limit, current + 0.04);
        return current;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [target]);

  const value = state === "done" ? 100 : Math.min(shown, state === "running" ? 99 : 100);
  const percent = Math.floor(value);
  return (
    <div className="scanbar" data-state={state}>
      <div className="scanbar__head">
        <strong aria-hidden="true">{percent}%</strong>
        <span>{state === "queued" ? "Waiting for the scanner" : state === "failed" ? "Stopped" : state === "done" ? "Finished" : "Scanning"}</span>
      </div>
      <div className="scanbar__track" role="progressbar" aria-label="Scan progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span className="scanbar__fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
