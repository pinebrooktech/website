"use client";

import { useEffect, useState } from "react";
import { scansShown } from "@/lib/scan-floor";
import { CountUp } from "../CountUp";

export function ScanCount() {
  const [total, setTotal] = useState(scansShown(0));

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

  return <CountUp value={`${total}+`} />;
}
