"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "../ui";
import { useInquiryModal } from "../../contexts/InquiryModalContext";

/** Secondary button that opens the inquiry dialog, for the "Ask about your sector" card. */
export function AskLink({ label, topic }: { label: string; topic: string }) {
  const { openModal } = useInquiryModal();
  return (
    <Button variant="secondary" onClick={() => openModal(topic)} className="self-start">
      {label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </Button>
  );
}

/**
 * A closing-band call to action. Without `href` it opens the inquiry dialog with the page's topic, which records where it came from.
 * With `href` it is a link, for the readiness check or the scan.
 */
export function CtaButton({ label, topic, href, variant = "secondary" }: { label: string; topic?: string; href?: string; variant?: "primary" | "secondary" }) {
  const { openModal } = useInquiryModal();
  const arrow = <ArrowRight className="w-5 h-5" aria-hidden="true" />;
  if (href) {
    return (
      <Button href={href} variant={variant} size="lg">
        {label} {arrow}
      </Button>
    );
  }
  return (
    <Button variant={variant} size="lg" onClick={() => openModal(topic)}>
      {label} {arrow}
    </Button>
  );
}
