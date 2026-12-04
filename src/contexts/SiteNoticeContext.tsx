"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// The contact form's repeat-send lock: 24 hours, to prevent spam/abuse.
const INQUIRY_TIMEOUT_MS = 24 * 60 * 60 * 1000;

interface ToastMessage {
  id: string;
  message: string;
}

/** The website's notices (toast) and the contact form's 24-hour resend lock. */
interface SiteNoticeContextType {
  toast: ToastMessage | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  hasSubmitted: boolean;
  setSubmitted: () => void;
}

const SiteNoticeContext = createContext<SiteNoticeContextType | undefined>(undefined);

export function SiteNoticeProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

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
    () => ({ toast, showToast, dismissToast, hasSubmitted, setSubmitted }),
    [toast, showToast, dismissToast, hasSubmitted, setSubmitted],
  );

  return <SiteNoticeContext.Provider value={value}>{children}</SiteNoticeContext.Provider>;
}

export function useSiteNotice() {
  const context = useContext(SiteNoticeContext);
  if (!context) {
    throw new Error("useSiteNotice must be used within a SiteNoticeProvider");
  }
  return context;
}
