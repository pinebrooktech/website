"use client";

import { ArrowRight } from "lucide-react";
import { ctaBtn } from "./styles";
import { useInquiryModal } from "../../contexts/InquiryModalContext";

/** Opens the inquiry modal and records which DPDPA page it came from. */
export function CtaButton({ label, topic }: { label: string; topic: string }) {
  const { openModal } = useInquiryModal();
  return (
    <button type="button" onClick={() => openModal(topic)} className={ctaBtn}>
      {label} <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </button>
  );
}
