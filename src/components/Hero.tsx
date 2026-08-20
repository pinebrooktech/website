"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Button } from "./Button";
import { openCal } from "../hooks/useCal";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-brand-surface-lowest">
      {/* Background Decor - Premium SVG Tech Grid, Rotating Digital Globe Video, & Glowing Orbs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Hardware-Accelerated Looping Tech Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          className="absolute inset-0 w-full h-full object-cover opacity-[100] mix-blend-screen"
        >
          <source 
            src="/videos/hero-background.mp4" 
            type="video/mp4" 
          />
        </video>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(2,6,15,0.2)_50%,var(--color-brand-surface-lowest)_100%)]"></div>
      </div>
      
      {/* Decorative Orbs */}
      <div className="absolute top-[10%] left-[10%] w-120 h-120 bg-brand-primary/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[10%] w-100 h-120 bg-brand-secondary/5 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="container mx-auto px-6 max-w-7xl relative z-10 flex flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-display font-bold tracking-tight mb-8 max-w-5xl flex flex-col items-center justify-center w-full"
        >
          <span className="text-[clamp(1.35rem,7.5vw,6rem)] leading-[1.05] bg-gradient-to-r from-white via-brand-accent to-brand-secondary bg-clip-text text-transparent mb-4 drop-shadow-[0_0_15px_rgba(0,122,255,0.3)] text-center pb-2 whitespace-nowrap">
            <span className="block">YOUR TECHNOLOGY PARTNER</span>
            <span className="block">FOR BUSINESS GROWTH</span>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-base md:text-lg font-normal leading-relaxed text-brand-text-muted mb-10 max-w-xl"
        >
          Enterprise-grade consulting, transformation, and <br/> managed services tailored to your business goals.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
        >
          <Button
            size="lg"
            variant="secondary"
            onClick={openCal}
            data-cal-link="pinebrook"
            data-cal-config='{"layout":"month_view"}'
            className="bg-transparent hover:bg-brand-accent hover:text-brand-surface border border-white/10 hover:border-brand-accent shadow-[0_0_15px_rgba(0,122,255,0.15)] hover:shadow-[0_0_25px_rgba(0,122,255,0.45)] hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
          >
            Schedule Discovery Call
          </Button>
          <Link
            href="/capabilities"
            className="inline-flex items-center justify-center font-medium transition-all duration-300 rounded-lg px-6 py-3.5 text-sm bg-white/[0.04] text-white hover:bg-white/10 border border-white/15 hover:border-brand-primary/50 cursor-pointer"
          >
            Explore Capabilities
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
