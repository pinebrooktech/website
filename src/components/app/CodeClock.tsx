"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function CodeClock({ remainingMs }: { remainingMs: number }) {
  const router = useRouter();
  const [seconds, setSeconds] = useState(() => Math.ceil(remainingMs / 1000));
  useEffect(() => {
    const started = Date.now();
    const tick = setInterval(() => {
      setSeconds(Math.ceil(Math.max(0, remainingMs - (Date.now() - started)) / 1000));
    }, 250);
    const next = setTimeout(() => router.refresh(), remainingMs + 300);
    return () => {
      clearInterval(tick);
      clearTimeout(next);
    };
  }, [remainingMs, router]);
  return <span>{seconds}s</span>;
}
