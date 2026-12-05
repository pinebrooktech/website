"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// Same conditions as the CSS sticky stack in index.css, plus motion: ScrollSmoother only runs when motion is allowed.
const STACKS = "(min-width: 640px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
// How long the finished deck rests, all tabs showing, before it scrolls away; matches the deck's bottom padding.
const REST = 0.14;
// How much each covered card sinks back, per card above it.
const SINK = 0.025;

type Props = { count: number; className?: string; children: ReactNode };

// The marketing pages scroll through GSAP ScrollSmoother, which moves the page with transforms, so CSS
// position: sticky cannot hold the cards. Where the smoother runs, pin them with ScrollTrigger instead.
// Without it (reduced motion, or before the script loads) the CSS sticky stack does the same job.
export function StackDeck({ count, className, children }: Props) {
  const deck = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = deck.current;
    if (!list) return;
    let media: gsap.MatchMedia | null = null;
    let frame = 0;

    const build = () => {
      media = gsap.matchMedia();
      media.add(STACKS, () => {
        const cards = gsap.utils.toArray<HTMLElement>(":scope > li", list);
        const pins = cards.map((card) => card.querySelector<HTMLElement>(".paths__pin")!);
        const sheets = cards.map((card) => card.querySelector<HTMLElement>(".paths__sheet")!);
        const last = cards.length - 1;
        const read = (name: string) => parseFloat(getComputedStyle(list).getPropertyValue(name)) || 0;
        const at = (i: number) => read("--deck-top") + i * read("--deck-step");
        list.dataset.motion = "pinned";

        cards.forEach((card, i) => {
          ScrollTrigger.create({
            trigger: card,
            start: () => `top ${at(i)}px`,
            endTrigger: cards[last],
            end: () => `top ${at(last) - window.innerHeight * REST}px`,
            pin: pins[i],
            pinSpacing: false,
          });
          if (i < last) {
            gsap.to(sheets[i], {
              scale: 1 - (last - i) * SINK,
              ease: "none",
              scrollTrigger: { trigger: cards[i + 1], start: "top bottom", endTrigger: cards[last], end: () => `top ${at(last)}px`, scrub: true },
            });
          }
        });

        return () => {
          delete list.dataset.motion;
        };
      });
    };

    // The smoother is created by the layout after this effect runs; wait for it, briefly. No smoother: CSS stacks.
    const wait = (tries: number) => {
      if (ScrollSmoother.get()) build();
      else if (tries < 90) frame = requestAnimationFrame(() => wait(tries + 1));
    };
    wait(0);

    return () => {
      cancelAnimationFrame(frame);
      media?.revert();
    };
  }, []);

  return (
    <ul ref={deck} className={className} style={{ "--n": count } as CSSProperties}>
      {children}
    </ul>
  );
}
