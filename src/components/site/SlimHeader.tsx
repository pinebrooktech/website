"use client";

import { Button } from "@/components/ui";
import { useInquiryModal } from "@/contexts/InquiryModalContext";
import { Logo } from "./Logo";
import "./site.css";

/** The slim marketing header around the sign-in page: the logo (to the website), the help link, a way back to the website, and Get in Touch. */
export function SlimHeader() {
  const { openModal } = useInquiryModal();
  return (
    <header className="site-slimbar" data-theme="light">
      <Logo eager />
      <div className="site-slimbar__end">
        <a className="site-slimbar__help" href="mailto:it@pinebrooktechnologies.com">Trouble signing in?</a>
        <Button variant="ghost" href="/" className="site-slimbar__back">Back to pinebrooktechnologies.com</Button>
        <Button variant="secondary" onClick={() => openModal()}>Get in Touch</Button>
      </div>
    </header>
  );
}
