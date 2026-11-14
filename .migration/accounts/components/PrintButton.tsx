"use client";

/** Opens the browser's print dialog, where "Save as PDF" makes the downloadable report. */
export function PrintButton() {
  return (
    <button type="button" className="pb-btn pb-btn--primary pb-btn--md no-print" onClick={() => window.print()}>
      Print or Save PDF
    </button>
  );
}
