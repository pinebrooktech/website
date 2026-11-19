"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "./Button";
import { useInquiryModal } from "../contexts/InquiryModalContext";

export function Hero() {
  const { openModal } = useInquiryModal();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  return (
    <section className="relative min-h-screen flex items-center pt-32 pb-24 overflow-hidden bg-[#060e20]">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="hero-video absolute inset-0 w-full h-full object-cover object-center"
        >
          <source
            src="/videos/hero-background.mp4"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,14,32,0.15)_0%,rgba(6,14,32,0.5)_70%,rgba(6,14,32,0.85)_100%)]"></div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#060e20] to-transparent"></div>
      </div>

      <div className="container mx-auto px-6 max-w-7xl relative z-10 flex flex-col items-center text-center gap-7">
        <h1 className="m-0 font-display font-bold uppercase tracking-[-0.02em] leading-[1.08] text-white text-[clamp(1.75rem,5.2vw,4.75rem)] max-w-6xl text-balance">
          <span className="block md:whitespace-nowrap">Your Technology Partner</span>
          <span className="block md:whitespace-nowrap">for Business Growth</span>
        </h1>

        <p className="m-0 text-base md:text-[19px] font-medium leading-relaxed text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] max-w-[560px]">
          We build capability centres, automate operations with AI, and make your data handling DPDPA-ready.
        </p>

        <div className="flex flex-col items-center justify-center gap-5 mt-4">
          <Button
            id="hero-schedule-btn"
            data-hero-schedule="true"
            size="lg"
            variant="primary"
            onClick={() => openModal("Discovery call")}
            className="h-auto bg-[#0066D6] hover:bg-[#0053b0] text-white shadow-[0_4px_20px_rgba(0,102,214,0.4)] hover:shadow-[0_6px_28px_rgba(0,102,214,0.6)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer px-8 py-4 text-base font-semibold rounded-[10px] focus-visible:ring-2 focus-visible:ring-[#0066D6] focus-visible:ring-offset-2 border-0"
          >
            Find your delivery bottleneck
          </Button>
          <Link
            href="/dpdpa/readiness"
            className="inline-flex items-center gap-2 text-base font-semibold text-white/90 hover:text-white underline-offset-4 hover:underline drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4fc3f0] rounded"
          >
            DPDPA readiness check <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
