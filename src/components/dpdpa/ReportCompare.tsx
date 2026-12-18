"use client";

import { useRef, type ReactNode } from "react";
import { MoveHorizontal } from "lucide-react";
import "./ReportCompare.css";

export function ReportCompare({ old, now, label }: { old: ReactNode; now: ReactNode; label: string }) {
  const frame = useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} className="rc">
      <div className="rc__layer rc__layer--now">{now}</div>
      <div className="rc__layer rc__layer--old">{old}</div>
      <span className="rc__tag rc__tag--old" aria-hidden="true">Old website</span>
      <span className="rc__tag rc__tag--now" aria-hidden="true">New website</span>
      <span className="rc__handle" aria-hidden="true"></span>
      <span className="rc__knob" aria-hidden="true">
        <MoveHorizontal className="h-5 w-5" strokeWidth={2} />
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        defaultValue={50}
        aria-label={label}
        className="rc__input"
        onInput={(event) => frame.current?.style.setProperty("--pos", `${event.currentTarget.value}%`)}
      />
    </div>
  );
}
