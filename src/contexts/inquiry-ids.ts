// Plain constants (no "use client"), so server components can read them too.

/** Fired on the window to preset the inline contact form. Nothing fires it since the inquiry dialog was removed. */
export const INLINE_INQUIRY_EVENT = "pb:inquiry-inline";
/** The id of the inline inquiry form's container (src/components/site/InquiryForm.tsx). */
export const INLINE_INQUIRY_ID = "inquiry";
