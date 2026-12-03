"use client";

/** Opens the browser's print dialog, where "Save as PDF" prints the results page as it is. */
export function PrintButton() {
  return (
    <button type="button" className="pb-btn pb-btn--primary pb-btn--md no-print" onClick={() => window.print()}>
      Print Results
    </button>
  );
}
