"use client";

import Link from "next/link";

/**
 * DPDPA notice + consent for every form that collects personal data.
 * Notice details have been moved to /privacy.
 * Keep DATA_CONTACT in sync with the footer.
 */
export const DATA_CONTACT = "info@pinebrooktechnologies.com";
export const RETENTION = "90 days";

export function ConsentNotice({
  id,
  checked,
  onChange,
  error,
  purpose,
  tone = "dark",
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: boolean;
  /** Narrows the consent text, for example "send this checklist". */
  purpose?: string;
  /** "light" for forms on a light background. The default suits dark panels. */
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  return (
    <div className="space-y-1.5 text-left">
      <label htmlFor={id} className={`flex items-start gap-2.5 cursor-pointer text-xs select-none ${light ? "text-lt-muted" : "text-white/90"}`}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error || undefined}
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#0066D6] cursor-pointer"
        />
        <span className="leading-relaxed">
          {purpose ? `I agree to PineBrook using these details only to ${purpose}. Deleted after ${RETENTION}. ` : "I agree to PineBrook using these details as per "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className={`underline underline-offset-2 transition-colors ${light ? "text-lt-link hover:text-brand-primary" : "text-[#38bdf8] hover:text-white"}`}
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error && <p className={`text-xs ${light ? "text-red-600" : "text-red-400"}`}>Please tick the box so we can use your details to reply.</p>}
    </div>
  );
}
