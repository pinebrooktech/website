"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { clearPending, readPending } from "@/lib/dpdpa/pending";
import { saveReadinessCheck } from "@/lib/dpdpa/save-check";
import { appPath } from "@/lib/paths";

/**
 * Where "Save and Track This Check" lands after sign-in (/readiness?save=1). If this browser kept the answers that click was made
 * for, they are stored as the signed-in person's check and the page moves to it. With nothing kept it says so and shows the form.
 */
export function SavePending() {
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<{ kind: "saving" } | { kind: "none" } | { kind: "error"; message: string }>({ kind: "saving" });

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const pending = readPending();
    if (!pending) {
      setState({ kind: "none" });
      return;
    }
    void saveReadinessCheck(pending)
      .then((result) => {
        if (result.ok) {
          clearPending();
          router.replace(appPath(`/readiness?${new URLSearchParams({ check: result.jobId, saved: "Saved. This check is now in your workspace." })}`));
        } else setState({ kind: "error", message: result.error });
      })
      .catch(() => setState({ kind: "error", message: "Something went wrong saving your check. Try again from the readiness page." }));
  }, [router]);

  if (state.kind === "saving") {
    return (
      <p className="notice notice--ok" role="status" data-saving-check>
        Saving your check…
      </p>
    );
  }
  if (state.kind === "none") {
    return (
      <p className="notice" role="status">
        There are no saved answers in this browser. Take the check below, or open one of yours.
      </p>
    );
  }
  return (
    <p className="notice notice--bad" role="alert">
      {state.message}
    </p>
  );
}
