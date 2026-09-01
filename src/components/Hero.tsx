"use client";

import { useEffect, useRef } from "react";
import { Button } from "./Button";
import { openCal } from "../hooks/useCal";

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
    <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-[#060e20]">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="hero-video absolute inset-0 w-full h-full object-cover object-center opacity-90"
        >
          <source 
            src="/videos/hero-background.mp4" 
            type="video/mp4" 
          />
        </video>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,14,32,0.1)_0%,rgba(6,14,32,0.45)_70%,rgba(6,14,32,0.8)_100%)]"></div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#060e20] to-transparent"></div>
      </div>
      
      <div className="container mx-auto px-6 max-w-7xl relative z-10 flex flex-col items-center text-center">
        <h1
          className="font-display font-bold tracking-tight mb-8 max-w-5xl flex flex-col items-center justify-center w-full"
        >
          <span className="text-[clamp(1.15rem,4.4vw,4.75rem)] leading-[1.1] text-white mb-4 text-center pb-2 whitespace-nowrap max-w-full">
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
          className="flex items-center justify-center mt-8"
        >
          <Button
            size="lg"
            variant="secondary"
            onClick={openCal}
            data-cal-link="pinebrook"
            data-cal-config='{"layout":"month_view"}'
            className="bg-transparent hover:bg-brand-accent hover:text-brand-surface border border-white/20 hover:border-brand-accent hover:-translate-y-0.5 transition-colors duration-200 cursor-pointer px-8 py-4 text-base"
          >
            Schedule Discovery Call
          </Button>
        </div>
      </div>
    </section>
  );
}
