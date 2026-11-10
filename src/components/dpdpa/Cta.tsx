"use client";

import { ArrowRight } from "lucide-react";
import { ctaBtn } from "./styles";
import { useInquiryModal } from "../../contexts/InquiryModalContext";

/** Text-style link that opens the inquiry modal, for the "Ask about your sector" card. */
export function AskLink({ label, topic }: { label: string; topic: string }) {
  const { openModal } = useInquiryModal();
  return (
    <button
      type="button"
      onClick={() => openModal(topic)}
      className="self-start inline-flex items-center gap-1.5 text-[#0a55ad] font-semibold hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066D6]"
    >
      {label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}

/** Opens the inquiry modal and records which DPDPA page it came from. */
export function CtaButton({ label, topic }: { label: string; topic: string }) {
  const { openModal } = useInquiryModal();
  return (
    <button type="button" onClick={() => openModal(topic)} className={ctaBtn}>
      {label} <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </button>
  );
}
