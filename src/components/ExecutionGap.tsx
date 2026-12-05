"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Band, Button, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { ServiceIcon } from "./site/ServiceIcon";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";
import { ONBOARD } from "@/lib/onboard";

const SLUGS = PROBLEMS.map((item) => slugOf(item.title));

const KEYS: Record<string, (index: number, last: number) => number> = {
  ArrowDown: (i, last) => (i >= last ? 0 : i + 1),
  ArrowRight: (i, last) => (i >= last ? 0 : i + 1),
  ArrowUp: (i, last) => (i <= 0 ? last : i - 1),
  ArrowLeft: (i, last) => (i <= 0 ? last : i - 1),
  Home: () => 0,
  End: (_, last) => last,
};

// Pick the problem you have, read the fix, act on it. The nine fixes sit stacked in one place and the picked one
// shows, so nothing moves when you pick. A link to /#problem arrives with that problem picked.
export function ExecutionGap() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const last = PROBLEMS.length - 1;

  useEffect(() => {
    const open = () => {
      const index = SLUGS.indexOf(decodeURIComponent(window.location.hash.slice(1)));
      if (index >= 0) setActive(index);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  // On a phone the tabs are a row that scrolls sideways; keep the picked one in view without moving the page.
  useEffect(() => {
    const tab = tabs.current[active];
    const row = tab?.parentElement;
    if (!tab || !row || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const move = KEYS[event.key];
    if (!move) return;
    event.preventDefault();
    const next = move(index, last);
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <Band tone="alt" id="solutions" className="overflow-hidden">
      <Reveal>
        <SectionHeading
          align="center"
          title="Great strategies need"
          accent="great execution."
          lead="Most organisations know where they want to go. Day-to-day operations are what hold them back. Pick the problem you have; we turn the plan into working systems."
          className="max-w-[56rem]"
        />
      </Reveal>

      <Reveal>
        <div className="picks">
          <div className="picks__tabs" role="tablist" aria-label="Problems we solve" aria-orientation="vertical">
            {PROBLEMS.map((item, i) => (
              <button
                key={SLUGS[i]}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`${SLUGS[i]}-tab`}
                className="picks__tab"
                aria-selected={i === active}
                aria-controls={`${SLUGS[i]}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(event) => onKeyDown(event, i)}
              >
                <ServiceIcon icon={item.icon} className="picks__icon" />
                <span className="picks__name">{item.title}</span>
                <ChevronRight className="picks__chev" aria-hidden="true" />
              </button>
            ))}
          </div>

          <ul className="picks__panels">
            {PROBLEMS.map((item, i) => (
              <li key={SLUGS[i]} id={SLUGS[i]} className="picks__panel" data-active={i === active}>
                <div id={`${SLUGS[i]}-panel`} role="tabpanel" aria-labelledby={`${SLUGS[i]}-tab`} className="picks__card">
                  <ServiceIcon icon={item.icon} className="picks__big" strokeWidth={1.25} />
                  <p className="picks__solution">{item.solution}</p>
                  <Button href={ONBOARD.request(SLUGS[i])} size="lg" variant="primary" className="picks__go">
                    Request This Service <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Band>
  );
}
