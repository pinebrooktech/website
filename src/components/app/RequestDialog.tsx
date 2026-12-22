"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui";
import { appPath } from "@/lib/paths";

export function RequestDialog({ open, children }: { open: boolean; children: ReactNode }) {
  const router = useRouter();
  return (
    <Dialog open={open} title="Send a request" onClose={() => router.replace(appPath("/services"), { scroll: false })}>
      {children}
    </Dialog>
  );
}
