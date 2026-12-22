"use client";

import { useState } from "react";
import { Button, Toast } from "@/components/ui";

type Phase =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "failed"; message: string };

const FALLBACK_NAME = "dpdpa-report.pdf";
const FAILED =
  "The report could not be prepared just now. Try again in a minute.";

function fileNameOf(disposition: string | null): string {
  const match = disposition?.match(/filename="([^"]+)"/);
  return match?.[1] ?? FALLBACK_NAME;
}

export function ReportDownload({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  async function download() {
    setPhase({ kind: "busy" });
    try {
      const response = await fetch(href, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = fileNameOf(response.headers.get("content-disposition"));
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setPhase({ kind: "idle" });
    } catch {
      setPhase({ kind: "failed", message: FAILED });
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={download}
        disabled={phase.kind === "busy"}
        aria-busy={phase.kind === "busy"}
      >
        {label}
      </Button>
      <Toast
        open={phase.kind === "busy"}
        duration={0}
        onClose={() => setPhase({ kind: "idle" })}
        dismissLabel="Hide"
      >
        Preparing report. You can keep working while it downloads.
      </Toast>
      <Toast
        open={phase.kind === "failed"}
        tone="bad"
        duration={8000}
        onClose={() => setPhase({ kind: "idle" })}
      >
        {phase.kind === "failed" ? phase.message : ""}
      </Toast>
    </>
  );
}
