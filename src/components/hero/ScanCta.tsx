"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useSessionHint } from "@/contexts/SessionHintContext";
import { appPath } from "@/lib/paths";

const ScanDialog = dynamic(() => import("./ScanDialog"), { ssr: false });

export function ScanCta() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { signedIn } = useSessionHint();
  if (signedIn) {
    return (
      <Button href={appPath("/dpdpa/new")} size="lg" variant="secondary" className="hero__scan">
        Check Web Readiness
      </Button>
    );
  }
  return (
    <>
      <Button
        type="button"
        size="lg"
        variant="secondary"
        className="hero__scan"
        aria-haspopup="dialog"
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
      >
        Check Web Readiness
      </Button>
      {loaded ? <ScanDialog open={open} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
