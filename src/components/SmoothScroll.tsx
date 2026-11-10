"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother);

/**
 * Wraps scrolling page content in GSAP ScrollSmoother.
 * Anything position:fixed (navbar, modals, toast) must live OUTSIDE this wrapper,
 * because the smoothed content is moved with transforms.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      const smoother = ScrollSmoother.create({
        wrapper: wrapper.current!,
        content: content.current!,
        smooth: 1.1,
        effects: true,
        smoothTouch: false,
        normalizeScroll: false,
      });

      // Same-page hash links (e.g. #readiness) glide instead of jumping.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
        if (!a) return;
        const id = a.getAttribute("href")!.slice(1);
        const target = id && document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        smoother.scrollTo(target, true, "top 96px");
        history.replaceState(null, "", `#${id}`);
      };
      document.addEventListener("click", onClick);

      // Arriving with a hash (e.g. /#solutions from another page).
      if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) requestAnimationFrame(() => smoother.scrollTo(target, false, "top 96px"));
      }

      return () => {
        document.removeEventListener("click", onClick);
        smoother.kill();
      };
    },
    { dependencies: [pathname], revertOnUpdate: true }
  );

  return (
    <div id="smooth-wrapper" ref={wrapper}>
      <div id="smooth-content" ref={content}>
        {children}
      </div>
    </div>
  );
}
