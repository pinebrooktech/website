import type { ScrollSmoother } from "gsap/ScrollSmoother";
import type { ScrollTrigger } from "gsap/ScrollTrigger";

export type Gsap = {
  gsap: typeof import("gsap").default;
  ScrollTrigger: typeof ScrollTrigger;
  ScrollSmoother: typeof ScrollSmoother;
};

let loaded: Promise<Gsap> | null = null;

export function loadGsap(): Promise<Gsap> {
  loaded ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/ScrollSmoother")]).then(
    ([core, trigger, smoother]) => {
      const gsap = core.default;
      gsap.registerPlugin(trigger.ScrollTrigger, smoother.ScrollSmoother);
      return { gsap, ScrollTrigger: trigger.ScrollTrigger, ScrollSmoother: smoother.ScrollSmoother };
    },
  );
  return loaded;
}
