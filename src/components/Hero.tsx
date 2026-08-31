"use client";

import Link from "next/link";
import { Button } from "./Button";
import { openCal } from "../hooks/useCal";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-brand-surface-lowest">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="hero-video absolute inset-0 w-full h-full object-cover mix-blend-screen"
        >
          <source 
            src="/videos/hero-background.mp4" 
            type="video/mp4" 
          />
        </video>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(2,6,15,0.2)_50%,var(--color-brand-surface-lowest)_100%)]"></div>
      </div>
      
      <div className="container mx-auto px-6 max-w-7xl relative z-10 flex flex-col items-center text-center">
        <h1
          className="font-display font-bold tracking-tight mb-8 max-w-5xl flex flex-col items-center justify-center w-full"
        >
          <span className="text-[clamp(1.35rem,7.5vw,6rem)] leading-[1.05] text-white mb-4 text-center pb-2 whitespace-nowrap">
            <span className="block">YOUR TECHNOLOGY PARTNER</span>
            <span className="block">FOR BUSINESS GROWTH</span>
          </span>
        </h1>

        <p
          className="text-base md:text-lg font-normal leading-relaxed text-brand-text-muted mb-10 max-w-xl"
        >
          Enterprise-grade consulting, transformation, and <br/> managed services tailored to your business goals.
        </p>

        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
        >
          <Button
            size="lg"
            variant="secondary"
            onClick={openCal}
            data-cal-link="pinebrook"
            data-cal-config='{"layout":"month_view"}'
            className="bg-transparent hover:bg-brand-accent hover:text-brand-surface border border-white/20 hover:border-brand-accent hover:-translate-y-0.5 transition-colors duration-200 cursor-pointer"
          >
            Schedule Discovery Call
          </Button>
          <Link
            href="/capabilities"
            className="inline-flex items-center justify-center font-medium transition-all duration-300 rounded-lg px-6 py-3.5 text-sm bg-white/[0.04] text-white hover:bg-white/10 border border-white/15 hover:border-brand-primary/50 cursor-pointer"
          >
            Explore Capabilities
          </Link>
        </div>
      </div>
    </section>
  );
}
