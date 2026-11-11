"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * One FAQ row. Opens on hover for mouse users, and on click, tap or keyboard for everyone else.
 * A click pins the row open so it does not close when the pointer leaves.
 * The answer stays in the DOM when closed, so crawlers and the FAQPage JSON-LD still match visible text.
 */
export function FaqRow({ q, a }: { q: string; a: string }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || pinned;
  const panelId = useId();

  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

  return (
    <div
      className="border-b border-[#bfcee9]"
      onMouseEnter={() => canHover() && setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setPinned((p) => !p)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setPinned(false);
              setHover(false);
            }
          }}
          className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left font-display text-[22px] font-medium leading-snug text-[#0b1326] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066D6] md:text-[26px]"
        >
          <span>{q}</span>
          <ChevronDown
            className={`h-6 w-6 shrink-0 text-[#0066D6] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-label={q}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="m-0 max-w-[700px] pb-5 text-base text-[#374662] md:text-lg">{a}</p>
        </div>
      </div>
    </div>
  );
}
