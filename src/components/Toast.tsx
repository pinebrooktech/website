"use client";

import { Toast as Notice } from "@/components/ui";
import { useSiteNotice } from "@/contexts/SiteNoticeContext";

/** The website's notices (showToast on useSiteNotice), drawn with the shared Toast primitive. Mounted once, by the layout. */
export function Toast() {
  const { toast, dismissToast } = useSiteNotice();
  return (
    <Notice key={toast?.id} open={Boolean(toast)} onClose={dismissToast} tone="ok" duration={5000}>
      {toast?.message}
    </Notice>
  );
}
