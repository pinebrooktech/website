"use client";

import { useEffect } from "react";

/** Brings an element into view on load when the URL has no #fragment, as after sign-in, which drops it. */
export function ScrollTo({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash) return;
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [id]);
  return null;
}
