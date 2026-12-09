"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type UIEvent } from "react";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { loadGsap, type Gsap } from "@/lib/gsap";

// Wide, tall screens that allow motion. Everywhere else the cards are a plain vertical list.
const PINNED = "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";

type Props = {
  id: string;
  labelledBy: string;
  labels: string[];
  head: ReactNode;
  children: ReactNode;
};

// The section pins to the screen and the page's scroll moves the cards sideways, one situation at a time.
// ScrollSmoother moves the page with transforms, so the pin is made with ScrollTrigger, and only once the
// smoother exists. A rail under the cards names each one, shows where the visitor is and jumps to any of them.
export function PathsTrack({ id, labelledBy, labels, head, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const lib = useRef<Gsap | null>(null);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const last = labels.length - 1;

  const jump = useCallback(
    (index: number) => {
      const st = trigger.current;
      if (!st) return;
      const top = st.start + (index / last) * (st.end - st.start);
      const smoother = lib.current?.ScrollSmoother.get();
      if (smoother) smoother.scrollTo(top, true);
      else window.scrollTo({ top, behavior: "smooth" });
    },
    [last],
  );

  useEffect(() => {
    const el = stage.current;
    const list = track.current;
    if (!el || !list) return;
    let media: ReturnType<Gsap["gsap"]["matchMedia"]> | null = null;
    let frame = 0;
    let cancelled = false;

    const build = ({ gsap, ScrollTrigger }: Gsap) => {
      media = gsap.matchMedia();
      media.add(PINNED, () => {
        const distance = () => Math.max(0, list.scrollWidth - (list.parentElement?.clientWidth ?? window.innerWidth));
        // Switch the layout first, so the pin measures the stage at its pinned size, not as a list.
        if (section.current) section.current.dataset.motion = "pinned";
        void el.offsetHeight;
        setPinned(true);
        const tween = gsap.to(list, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              el.style.setProperty("--p", self.progress.toFixed(4));
              const next = Math.min(last, Math.round(self.progress * last));
              setActive((current) => (current === next ? current : next));
            },
          },
        });
        trigger.current = tween.scrollTrigger ?? null;
        void document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => {
          trigger.current = null;
          if (section.current) section.current.dataset.motion = "list";
          setPinned(false);
          el.style.removeProperty("--p");
        };
      });
    };

    // The layout creates the smoother after this effect runs, so wait for it, briefly. Without one the list stays vertical.
    const wait = (g: Gsap, tries: number) => {
      if (g.ScrollSmoother.get()) build(g);
      else if (tries < 90) frame = requestAnimationFrame(() => wait(g, tries + 1));
    };
    loadGsap().then((g) => {
      if (cancelled) return;
      lib.current = g;
      wait(g, 0);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      media?.revert();
    };
  }, [last]);

  // Mark the card in view, so the others can step back.
  useEffect(() => {
    const list = track.current;
    if (!list) return;
    Array.from(list.children).forEach((card, i) => {
      (card as HTMLElement).dataset.state = pinned && i !== active ? "idle" : "active";
    });
  }, [active, pinned]);

  // Tabbing to a link in a card that is off screen brings that card in.
  const onFocus = (event: React.FocusEvent<HTMLUListElement>) => {
    if (!pinned) return;
    const card = (event.target as HTMLElement).closest("li");
    const index = card ? Array.from(event.currentTarget.children).indexOf(card) : -1;
    if (index >= 0 && index !== active) jump(index);
  };
  // The viewport clips the track; the browser must not scroll it on its own.
  const onClip = (event: UIEvent<HTMLDivElement>) => {
    event.currentTarget.scrollLeft = 0;
  };

  return (
    <section ref={section} id={id} className="paths" aria-labelledby={labelledBy} data-motion={pinned ? "pinned" : "list"}>
      <div ref={stage} className="paths__stage" data-active={active}>
        {head}
        <div className="paths__viewport" onScroll={onClip}>
          <ul ref={track} className="paths__track" onFocusCapture={onFocus}>
            {children}
          </ul>
        </div>
        <nav className="paths__rail" aria-label="Starting points" hidden={!pinned}>
          <ol className="paths__stops">
            {labels.map((label, i) => (
              <li key={label}>
                <button type="button" className="paths__stop" aria-current={i === active ? "step" : undefined} onClick={() => jump(i)}>
                  {label}
                </button>
              </li>
            ))}
          </ol>
          <span className="paths__line" aria-hidden="true" />
          <span className="paths__hint" aria-hidden="true" data-done={active === last}>
            Keep scrolling
          </span>
        </nav>
      </div>
    </section>
  );
}
