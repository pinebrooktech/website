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
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: boolean;
  /** Narrows the consent text, for example "send this checklist". */
  purpose?: string;
}) {
  return (
    <div className="space-y-1.5 text-left">
      <label htmlFor={id} className="flex items-start gap-2.5 cursor-pointer text-xs text-white/90 select-none">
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
            className="text-[#38bdf8] underline underline-offset-2 hover:text-white transition-colors"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error && <p className="text-xs text-red-400">Please tick the box so we can use your details to reply.</p>}
    </div>
  );
}
