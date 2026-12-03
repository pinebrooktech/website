"use client";

import { useEffect, useState } from "react";

const BUILD = process.env.NEXT_PUBLIC_BUILD_ID ?? "local";
const CHECK_EVERY_MS = 5 * 60 * 1000;

/**
 * Tells someone whose tab is open on an older build that a newer one is out. It asks /api/version when
 * the tab comes back into view and every five minutes, and says nothing when the check fails.
 */
export function UpdateToast() {
  const [stale, setStale] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let stopped = false;
    const check = async () => {
      try {
        const response = await fetch("/api/version", { cache: "no-store" });
        if (!response.ok) return;
        const { build } = (await response.json()) as { build?: string };
        if (!stopped && build && build !== BUILD) setStale(true);
      } catch {
        /* offline or between deploys: try again later */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    void check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  if (!stale || dismissed) return null;
  return (
    <div role="status" className="update-toast no-print" data-update-toast>
      <span>Refresh for latest update</span>
      <button type="button" className="update-toast__go" onClick={() => window.location.reload()}>
        Refresh
      </button>
      <button type="button" className="update-toast__close" aria-label="Dismiss" onClick={() => setDismissed(true)}>
        ×
      </button>
    </div>
  );
}
