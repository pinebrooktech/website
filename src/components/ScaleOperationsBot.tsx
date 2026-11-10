"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, X, MessageSquare } from "lucide-react";
import { openCal } from "../hooks/useCal";
import { useInquiryModal } from "../contexts/InquiryModalContext";

export function ScaleOperationsBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isHeroButtonVisible, setIsHeroButtonVisible] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { openModal } = useInquiryModal();
  const cardRef = useRef<HTMLDivElement>(null);

  // Monitor visibility of the Hero schedule button and page scroll
  useEffect(() => {
    let observer: IntersectionObserver | null = null;

    const attachObserver = () => {
      const heroBtn =
        document.getElementById("hero-schedule-btn") ||
        document.querySelector('[data-hero-schedule="true"]');

      if (heroBtn && typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          ([entry]) => {
            setIsHeroButtonVisible(entry.isIntersecting);
          },
          { threshold: 0.1 }
        );
        observer.observe(heroBtn);
      }
    };

    attachObserver();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 180);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close on Escape or click outside
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }

    function handleClickOutside(e: MouseEvent) {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // The floating widget appears only on scroll when the hero schedule button is not in view
  const shouldShow = isOpen || (isHeroButtonVisible ? false : isScrolled);

  return (
    <div ref={cardRef} className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end pointer-events-none">
      {/* Popover Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-[calc(100vw-2.5rem)] sm:w-[360px] bg-[#0b1326] text-white rounded-2xl border border-white/15 p-5 shadow-[0_16px_40px_rgba(0,0,0,0.5)] mb-3 pointer-events-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assessment-title"
          >
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <h3 id="assessment-title" className="font-display font-medium text-lg text-white m-0 leading-snug">
                Find where your team loses time
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/50 hover:text-white p-1 rounded-md transition-colors cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-white/75 leading-relaxed m-0 mb-5">
              In two weeks, we map where your delivery team loses time, budget, and control. Then we show you what to automate or fix before you commit to new headcount.
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={openCal}
                data-cal-link="pinebrook"
                data-cal-config='{"layout":"month_view"}'
                className="w-full flex items-center justify-center gap-2 bg-[#0066D6] hover:bg-[#0053b0] text-white font-medium py-3 px-4 rounded-xl text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066D6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1326]"
              >
                <Calendar className="w-4 h-4" />
                <span>Book a discovery call</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  openModal();
                }}
                className="w-full flex items-center justify-center gap-1.5 text-xs text-white/60 hover:text-white py-1.5 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send a written inquiry instead</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Pill: Only appears on scroll when schedule button is not in view */}
      <AnimatePresence>
        {shouldShow && (
          <motion.button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-full shadow-[0_6px_24px_rgba(0,102,214,0.35)] border border-white/10 text-sm font-medium transition-colors cursor-pointer ${
              isOpen
                ? "bg-[#17254d] text-white"
                : "bg-[#0066D6] hover:bg-[#0053b0] text-white"
            }`}
            aria-label="Find your delivery bottlenecks"
            aria-expanded={isOpen}
          >
            <Calendar className="w-4 h-4" />
            <span>Connect</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
