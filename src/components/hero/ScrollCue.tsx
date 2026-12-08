"use client";

import { useEffect, useState } from "react";

// A quiet prompt at the foot of the hero that points at the next section. It goes away once the visitor scrolls.
export function ScrollCue({ href }: { href: string }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const onScroll = () => setGone(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a className="hero__cue" href={href} data-gone={gone} tabIndex={gone ? -1 : 0} aria-hidden={gone || undefined}>
      <span>Scroll to explore</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </a>
  );
}
