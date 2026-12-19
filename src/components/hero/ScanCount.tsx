"use client";

import { useEffect, useState } from "react";
import { CountUp } from "../CountUp";

export function ScanCount() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch("/api/scan-count", { signal: controller.signal });
        if (!response.ok) return;
        const data: { scans?: unknown } = await response.json();
        if (typeof data.scans === "number") setTotal(data.scans);
      } catch {}
    })();
    return () => controller.abort();
  }, []);

  return total ? <CountUp value={`${total}+`} /> : <span aria-hidden="true">–</span>;
}
