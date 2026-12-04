"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

interface ToastMessage {
  id: string;
  message: string;
}

interface SiteNoticeContextType {
  toast: ToastMessage | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
}

const SiteNoticeContext = createContext<SiteNoticeContextType | undefined>(undefined);

export function SiteNoticeProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((message: string) => {
    setToast({ id: Math.random().toString(36).substring(2, 9), message });
  }, []);
  const value = useMemo(() => ({ toast, showToast, dismissToast }), [toast, showToast, dismissToast]);
  return <SiteNoticeContext.Provider value={value}>{children}</SiteNoticeContext.Provider>;
}

export function useSiteNotice() {
  const context = useContext(SiteNoticeContext);
  if (!context) {
    throw new Error("useSiteNotice must be used within a SiteNoticeProvider");
  }
  return context;
}
