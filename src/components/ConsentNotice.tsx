import Link from "next/link";
import { Checkbox } from "./ui";

/*
 * DPDPA notice + consent for every form that collects personal data. Notice details live on /privacy.
 * Keep DATA_CONTACT in sync with the footer.
 *
 * This module has no "use client" on purpose: DATA_CONTACT and RETENTION are plain constants that the server-rendered
 * /privacy page reads. Behind a client boundary they arrive on the server as references, not strings, which broke the
 * mailto links there. The component takes its handler from a client parent, so it still works in forms.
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
  /** Accepted for old callers and ignored: colours now follow the theme scope the form sits in. */
  tone?: "dark" | "light";
}) {
  return (
    <div className="flex flex-col gap-1.5 text-left">
      <Checkbox
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={error || undefined}
        required
        className="items-start text-xs leading-relaxed text-text-muted"
        label={
          <>
            {purpose ? `I agree to PineBrook using these details only to ${purpose}. Deleted after ${RETENTION}. ` : "I agree to PineBrook using these details as per "}
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-medium text-link underline underline-offset-2 hover:text-ink">
              Privacy Policy
            </Link>
            .
          </>
        }
      />
      {error && <p className="m-0 text-xs font-medium text-bad">Please tick the box so we can use your details to reply.</p>}
    </div>
  );
}
