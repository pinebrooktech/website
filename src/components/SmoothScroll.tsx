"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother);

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [reduce, setReduce] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useGSAP(
    () => {
      if (reduce) return;

      const smoother = ScrollSmoother.create({
        wrapper: wrapper.current!,
        content: content.current!,
        smooth: 1.1,
        effects: true,
        smoothTouch: false,
        normalizeScroll: false,
      });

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

      const onHash = () => {
        const target = location.hash && document.getElementById(location.hash.slice(1));
        if (target) smoother.scrollTo(target, true, "top 96px");
      };
      window.addEventListener("hashchange", onHash);

      if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) requestAnimationFrame(() => smoother.scrollTo(target, false, "top 96px"));
      }

      return () => {
        window.removeEventListener("hashchange", onHash);
        document.removeEventListener("click", onClick);
        smoother.kill();
      };
    },
    { dependencies: [pathname, reduce], revertOnUpdate: true }
  );

  return (
    <div id="smooth-wrapper" ref={wrapper}>
      <div id="smooth-content" ref={content}>
        {children}
      </div>
    </div>
  );
}
