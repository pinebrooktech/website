"use client";

import { Dialog } from "@/components/ui";
import { useInquiryModal } from "@/contexts/InquiryModalContext";
import { InquiryForm } from "./InquiryForm";

/** The one inquiry dialog. Anything on the site opens it with useInquiryModal().openModal(topic?, details?). Mounted once, by the layout. */
export function InquiryDialog() {
  const { isOpen, closeModal, topic, details, hasSubmitted } = useInquiryModal();
  return (
    <Dialog
      open={isOpen}
      onClose={closeModal}
      className="site-dialog"
      title="Get in Touch"
      description={hasSubmitted ? undefined : "Tell us a little about you and what you need. A PineBrook partner replies within 24 business hours."}
    >
      {isOpen ? <InquiryForm key={`${topic}|${details ? "d" : ""}`} variant="dialog" topic={topic} details={details} onDone={closeModal} /> : null}
    </Dialog>
  );
}
