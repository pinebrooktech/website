import { ArrowRight } from "lucide-react";
import { Button } from "../ui";
import { DPDPA_SLUG, ONBOARD } from "@/lib/onboard";

export function AskLink({ label }: { label: string }) {
  return (
    <Button variant="secondary" href={ONBOARD.request(DPDPA_SLUG)} className="self-start">
      {label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </Button>
  );
}

export function CtaButton({ label, href }: { label: string; href?: string }) {
  return (
    <Button href={href ?? ONBOARD.request(DPDPA_SLUG)} variant="primary" size="lg">
      {label} <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </Button>
  );
}
