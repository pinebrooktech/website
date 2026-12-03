"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

/** What the website's header and footer need to know about the visitor. It is a hint for the chrome, never a permission check. */
export type SessionHint = { signedIn: boolean; name: string; initials: string; role: string | null };

const SIGNED_OUT: SessionHint = { signedIn: false, name: "", initials: "", role: null };
const REFRESH_AFTER_MS = 30_000;

const SessionHintContext = createContext<SessionHint>(SIGNED_OUT);

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };

/**
 * Asks /api/session/hint once after the first paint, so marketing pages stay static and show the signed-out header until the answer
 * arrives (the account slot reserves its width, so nothing moves). Asks again when the tab comes back or the page is restored from
 * the back/forward cache, so signing in or out elsewhere shows up without a reload.
 */
export function SessionHintProvider({ children }: { children: React.ReactNode }) {
  const [hint, setHint] = useState<SessionHint>(SIGNED_OUT);

  useEffect(() => {
    let alive = true;
    let last = 0;
    const load = async () => {
      last = Date.now();
      try {
        const response = await fetch("/api/session/hint", { cache: "no-store", credentials: "same-origin" });
        if (!response.ok || !alive) return;
        const body = (await response.json()) as Partial<SessionHint>;
        if (!alive) return;
        setHint(body.signedIn ? { signedIn: true, name: body.name ?? "", initials: body.initials ?? "", role: body.role ?? null } : SIGNED_OUT);
      } catch {
        // offline or blocked: stay on the signed-out header
      }
    };
    const refresh = () => {
      if (Date.now() - last > REFRESH_AFTER_MS) void load();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        last = 0;
        refresh();
      }
    };
    // After the first paint: let the browser finish painting and hydrating before the request goes out.
    const idleWindow = window as IdleWindow;
    const start = () => void load();
    const handle = idleWindow.requestIdleCallback ? idleWindow.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 200);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onShow);
    return () => {
      alive = false;
      idleWindow.cancelIdleCallback?.(handle);
      window.clearTimeout(handle);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

  return <SessionHintContext.Provider value={hint}>{children}</SessionHintContext.Provider>;
}

export function useSessionHint(): SessionHint {
  return useContext(SessionHintContext);
}
