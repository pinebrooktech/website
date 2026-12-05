"use client";

import { useEffect, useState } from "react";
import { DPDPA_DEADLINE } from "@/lib/seo/dpdpa";

// Days until the Act's core duties apply. Worked out in the browser so a cached page never shows a stale count.
export function DaysLeft() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    setDays(Math.max(0, Math.ceil((DPDPA_DEADLINE.getTime() - Date.now()) / 864e5)));
  }, []);

  return (
    <span className="paths__days" data-ready={days !== null}>
      <strong>{days ?? 0}</strong> days left
    </span>
  );
}
