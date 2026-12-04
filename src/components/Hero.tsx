"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "./ui";
import { Testimonials } from "./site/Testimonials";
import { ONBOARD } from "@/lib/onboard";

/**
 * The home hero, in its original look: the background video under a navy vignette, the uppercase headline, one call to action
 * (the readiness check, inside the workspace) and what customers say, on a light glass card.
 */
export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  return (
    <section className="hero relative flex min-h-svh items-center overflow-hidden pt-32 pb-20" data-theme="dark">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <video ref={videoRef} autoPlay loop muted playsInline preload="auto" className="hero-video absolute inset-0 h-full w-full object-cover object-center">
          <source src="/videos/hero-background.mp4" type="video/mp4" />
        </video>
        <div className="hero__vignette absolute inset-0" />
        <div className="hero__fade absolute bottom-0 left-0 right-0 h-32" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-7 px-6 text-center">
        <h1 className="hero__title m-0 max-w-6xl font-display text-[clamp(1.75rem,5.2vw,4.75rem)] font-bold uppercase leading-[1.08] tracking-[-0.02em] text-balance">
          <span className="block md:whitespace-nowrap">Your Technology Partner</span>
          <span className="block md:whitespace-nowrap">for Business Growth</span>
        </h1>

        <p className="hero__lead m-0 max-w-[600px] text-base font-medium leading-relaxed md:text-[19px]">
          We build capability centres, automate operations with AI, and get your data handling ready for India&rsquo;s DPDP Act.
        </p>

        <div className="mt-2 flex flex-col items-center">
          <Button id="hero-readiness-btn" href={ONBOARD.readiness} size="lg" variant="primary" className="hero__cta">
            Start the Readiness Check <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="hero__voices mt-6 w-full max-w-[36rem] text-left" data-theme="light">
          <Testimonials />
        </div>
      </div>
    </section>
  );
}
