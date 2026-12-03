"use client";

import { useEffect, useRef } from "react";
import { Band, Button, SectionHeading } from "./ui";
import { useInquiryModal } from "../contexts/InquiryModalContext";

/** The home hero: smoked dark glass (D6) over the background video. The video is decoration; the glass keeps the text at 4.5:1 or better. */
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
    <Band tone="dark" contained={false} className="flex min-h-svh items-center overflow-hidden pt-32 pb-24">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="hero-video absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src="/videos/hero-background.mp4" type="video/mp4" />
        </video>
        {/* The smoke: the dark band fill laid over the video, blurred at the glass strength. */}
        <div className="absolute inset-0 opacity-80" style={{ background: "var(--band-fill)", backdropFilter: "var(--glass-filter)", WebkitBackdropFilter: "var(--glass-filter)" }} />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center gap-8 px-[var(--band-x)] text-center">
        <SectionHeading
          as="h1"
          align="center"
          title="Your technology partner for"
          accent="business growth."
          lead="We build capability centres, automate operations with AI, and make your data handling DPDPA-ready."
          className="max-w-[56rem]"
        />
        <div className="mt-2 flex w-full flex-col items-stretch justify-center gap-4 sm:w-auto sm:flex-row">
          <Button href="/dpdpa/readiness" size="lg" variant="primary">
            Start the Readiness Check
          </Button>
          <Button
            id="hero-schedule-btn"
            data-hero-schedule="true"
            size="lg"
            variant="secondary"
            onClick={() => openModal("Find your delivery bottleneck")}
          >
            Get in Touch
          </Button>
        </div>
      </div>
    </Band>
  );
}
