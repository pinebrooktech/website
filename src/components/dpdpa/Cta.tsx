import { ArrowRight } from "lucide-react";
import { Button } from "../ui";
import { DPDPA_SLUG, ONBOARD } from "@/lib/onboard";

/** Ghost link into the workspace's request form with DPDPA chosen, for the "Ask about your sector" card. */
export function AskLink({ label }: { label: string; topic?: string }) {
  return (
    <Button variant="ghost" href={ONBOARD.request(DPDPA_SLUG)} className="self-start">
      {label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </Button>
  );
}

/**
 * A closing-band call to action. Without `href` it opens the workspace's request form with DPDPA chosen (a signed-out visitor signs in
 * on the way). With `href` it goes there instead, for the readiness check or the scan.
 */
export function CtaButton({ label, href, variant = "secondary" }: { label: string; topic?: string; href?: string; variant?: "primary" | "secondary" }) {
  return (
    <Button href={href ?? ONBOARD.request(DPDPA_SLUG)} variant={variant} size="lg">
      {label} <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </Button>
  );
}
