"use client";

import { Button } from "@/components/ui";

/** Opens the browser's print dialog, where "Save as PDF" prints the results page as it is. */
export function PrintButton() {
  return (
    <Button className="no-print" onClick={() => window.print()}>
      Print Results
    </Button>
  );
}
