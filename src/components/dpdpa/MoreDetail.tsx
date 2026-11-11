"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/** "More detail" disclosure under an FAQ answer. Opens on hover for mouse users, click or tap otherwise. */
export function MoreDetail({ children }: { children: string }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || pinned;
  const panelId = useId();

  return (
    <div
      onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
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
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0a55ad] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066D6]"
      >
        More detail
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div
        id={panelId}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="m-0 mt-3 max-w-[640px] text-base text-[#374662]">{children}</p>
        </div>
      </div>
    </div>
  );
}
