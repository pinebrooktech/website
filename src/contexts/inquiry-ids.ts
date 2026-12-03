// Plain constants (no "use client"), so server components can read them too.

/** Fired on the window when Get in Touch is used on a page that already shows the inquiry form inline. The inline form listens for it. */
export const INLINE_INQUIRY_EVENT = "pb:inquiry-inline";
/** The id of the inline inquiry form's container (src/components/site/InquiryForm.tsx). */
export const INLINE_INQUIRY_ID = "inquiry";
