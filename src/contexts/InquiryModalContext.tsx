"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Toast } from "@/components/ui/Toast";
import { INLINE_INQUIRY_EVENT, INLINE_INQUIRY_ID } from "./inquiry-ids";

// Block repeat inquiries for 24 hours to prevent spam/abuse
const INQUIRY_TIMEOUT_MS = 24 * 60 * 60 * 1000;

interface ToastMessage {
  id: string;
  message: string;
}

interface InquiryModalContextType {
  isOpen: boolean;
  /**
   * Opens the one inquiry form. `topic` presets what it is about; `details` travel with the enquiry, for example readiness results.
   * On a page that already shows the form inline (/contact) the form is brought into view instead of opening a dialog over it.
   */
  openModal: (topic?: unknown, details?: Record<string, unknown>) => void;
  topic: string;
  details: Record<string, unknown> | null;
  closeModal: () => void;
  toast: ToastMessage | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  hasSubmitted: boolean;
  setSubmitted: () => void;
}

const InquiryModalContext = createContext<InquiryModalContextType | undefined>(undefined);

export function InquiryModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [topic, setTopic] = useState("");
  const [details, setDetails] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    try {
      const submittedAt = localStorage.getItem("pb_inquiry_submitted_at");
      if (submittedAt) {
        if (Date.now() - parseInt(submittedAt, 10) < INQUIRY_TIMEOUT_MS) setHasSubmitted(true);
        else localStorage.removeItem("pb_inquiry_submitted_at"); // expired
      }
    } catch {
      // storage can be blocked; the form still works
    }
  }, []);

  // Callers sometimes pass openModal straight to onClick, so ignore anything that is not a string.
  const openModal = useCallback((t?: unknown, d?: Record<string, unknown>) => {
    const nextTopic = typeof t === "string" ? t : "";
    const nextDetails = typeof t === "string" && d ? d : null;
    const inline = document.getElementById(INLINE_INQUIRY_ID);
    if (inline) {
      // The page has its own form: take the person to it rather than covering it.
      window.dispatchEvent(new CustomEvent(INLINE_INQUIRY_EVENT, { detail: { topic: nextTopic, details: nextDetails } }));
      inline.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      inline.querySelector<HTMLElement>("input:not([type=hidden]), textarea, select")?.focus({ preventScroll: true });
      return;
    }
    setTopic(nextTopic);
    setDetails(nextDetails);
    setIsOpen(true);
  }, []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  const dismissToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((message: string) => {
    setToast({ id: Math.random().toString(36).substring(2, 9), message });
  }, []);

  const setSubmitted = useCallback(() => {
    try {
      localStorage.setItem("pb_inquiry_submitted_at", Date.now().toString());
    } catch {
      // storage can be blocked; the lock then lasts for this page view only
    }
    setHasSubmitted(true);
  }, []);

  const value = useMemo(
    () => ({ isOpen, openModal, topic, details, closeModal, toast, showToast, dismissToast, hasSubmitted, setSubmitted }),
    [isOpen, openModal, topic, details, closeModal, toast, showToast, dismissToast, hasSubmitted, setSubmitted],
  );

  return <InquiryModalContext.Provider value={value}>{children}</InquiryModalContext.Provider>;
}

export function useInquiryModal() {
  const context = useContext(InquiryModalContext);
  if (!context) {
    throw new Error("useInquiryModal must be used within an InquiryModalProvider");
  }
  return context;
}

/** The website's notices (showToast above), drawn with the shared Toast. Mounted once, by each layout that has the provider. */
export function InquiryToast() {
  const { toast, dismissToast } = useInquiryModal();
  return (
    <Toast key={toast?.id} open={Boolean(toast)} onClose={dismissToast} tone="ok" duration={5000}>
      {toast?.message}
    </Toast>
  );
}
