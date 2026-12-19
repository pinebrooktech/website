"use client";

import { useEffect, useState } from "react";
import { CountUp } from "../CountUp";

const REFRESH = 60_000;

export function ScanCount() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch("/api/scan-count", { signal: controller.signal });
        if (!response.ok) return;
        const data: { scans?: unknown } = await response.json();
        if (typeof data.scans === "number") setTotal(data.scans);
      } catch {}
    };
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, REFRESH);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  return total === null ? <span aria-hidden="true">–</span> : <CountUp value={String(total)} />;
}
