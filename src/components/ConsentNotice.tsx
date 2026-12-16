import Link from "next/link";
import { Checkbox } from "./ui";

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
  purpose?: string;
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
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-normal text-link underline underline-offset-2 hover:text-ink">
              Privacy Policy
            </Link>
            . Questions:{" "}
            <a href={`mailto:${DATA_CONTACT}`} className="font-normal text-link underline underline-offset-2 hover:text-ink">
              {DATA_CONTACT}
            </a>
          </>
        }
      />
      {error && <p className="m-0 text-xs font-normal text-bad">Please tick the box so we can use your details to reply.</p>}
    </div>
  );
}
