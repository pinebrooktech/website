"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Band, Button, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { ServiceIcon } from "./site/ServiceIcon";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";
import { ONBOARD } from "@/lib/onboard";

const SLUGS = PROBLEMS.map((item) => slugOf(item.title));
const LAST = PROBLEMS.length - 1;

// The nine problems sit in a menu that opens on hover, on tap or from the keyboard. The fix for the one picked shows
// below it. A link to /#problem arrives with that problem picked.
export function ExecutionGap() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const touched = useRef(false);
  const focusOnOpen = useRef(false);

  useEffect(() => {
    const show = () => {
      const index = SLUGS.indexOf(decodeURIComponent(window.location.hash.slice(1)));
      if (index >= 0) setActive(index);
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);

  // Opened from the keyboard: move focus to the option picked.
  useEffect(() => {
    if (open && focusOnOpen.current) {
      focusOnOpen.current = false;
      options.current[active]?.focus();
    }
  }, [open, active]);

  // A tap outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const outside = (event: globalThis.PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const pick = (index: number, fromKeyboard: boolean) => {
    setActive(index);
    setOpen(false);
    if (fromKeyboard) trigger.current?.focus();
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    touched.current = event.pointerType === "touch";
  };

  // A press keeps focus where it is. Focusing an option on press makes the browser scroll the smoothed page, which
  // moves the menu away from the pointer before the click lands. The keyboard still moves focus as usual.
  const keepFocus = (event: MouseEvent<HTMLElement>) => event.preventDefault();

  // A tap opens or closes the menu. Mouse users open it by hovering; a click on the trigger then does nothing extra.
  // A keyboard click (detail 0) toggles it.
  const onTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (touched.current || event.detail === 0) setOpen((value) => !value);
  };

  const onTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      focusOnOpen.current = true;
      setOpen(true);
    }
  };

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    const current = options.current.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    const step: Record<string, number | "end" | "start"> = { ArrowDown: 1, ArrowUp: -1, Home: "start", End: "end" };
    const move = step[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const next = move === "start" ? 0 : move === "end" ? LAST : (current + move + PROBLEMS.length) % PROBLEMS.length;
    options.current[next]?.focus();
  };

  // Focus that leaves the menu closes it.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  };

  return (
    <Band tone="alt" id="solutions" className="overflow-hidden">
      <Reveal>
        <SectionHeading
          align="center"
          title="Great strategies need"
          accent="great execution."
          lead="Most organisations know where they want to go. Day-to-day operations hold them back. Pick your problem; we turn the plan into working systems."
          className="max-w-[56rem]"
        />
      </Reveal>

      <div className="picks">
          <div ref={menu} className="picks__menu" data-open={open} onMouseEnter={() => !touched.current && setOpen(true)} onMouseLeave={() => !touched.current && setOpen(false)} onBlur={onBlur} onKeyDown={onMenuKey}>
            <button
              ref={trigger}
              type="button"
              className="picks__trigger"
              aria-expanded={open}
              aria-controls="problem-menu"
              onPointerDown={onPointerDown}
              onMouseDown={keepFocus}
              onClick={onTriggerClick}
              onKeyDown={onTriggerKey}
            >
              <ServiceIcon icon={PROBLEMS[active].icon} className="picks__icon" />
              <span className="picks__name">{PROBLEMS[active].title}</span>
              <ChevronDown className="picks__caret" aria-hidden="true" />
            </button>

            <ul id="problem-menu" className="picks__list">
              {PROBLEMS.map((item, i) => (
                <li key={SLUGS[i]}>
                  <button
                    ref={(node) => {
                      options.current[i] = node;
                    }}
                    type="button"
                    className="picks__option"
                    aria-current={i === active ? "true" : undefined}
                    tabIndex={open ? 0 : -1}
                    onPointerDown={onPointerDown}
                    onMouseDown={keepFocus}
                    onClick={(event) => pick(i, event.detail === 0)}
                  >
                    <ServiceIcon icon={item.icon} className="picks__icon" />
                    <span>{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <ul className="picks__panels">
            {PROBLEMS.map((item, i) => (
              <li key={SLUGS[i]} id={SLUGS[i]} className="picks__panel" data-active={i === active}>
                <div className="picks__card">
                  <ServiceIcon icon={item.icon} className="picks__big" strokeWidth={1.25} />
                  <p className="picks__solution">{item.solution}</p>
                  <Button href={ONBOARD.request(SLUGS[i])} size="lg" variant="primary" className="picks__go" onMouseDown={keepFocus}>
                    Request This Service <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
      </div>
    </Band>
  );
}
