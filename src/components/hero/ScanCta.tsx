"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useSessionHint } from "@/contexts/SessionHintContext";
import { appPath } from "@/lib/paths";

const ScanDialog = dynamic(() => import("./ScanDialog"), { ssr: false });

export function ScanCta({ label, className }: { label: string; className: string }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { signedIn } = useSessionHint();
  if (signedIn) {
    return (
      <Button href={appPath("/dpdpa/new")} size="md" variant="primary" className={className}>
        {label}
      </Button>
    );
  }
  return (
    <>
      <Button
        type="button"
        size="md"
        variant="primary"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
      >
        {label}
      </Button>
      {loaded ? <ScanDialog open={open} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
