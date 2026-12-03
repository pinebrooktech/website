import { ArrowRight } from "lucide-react";
import { appPath } from "@/lib/paths";
import { Band, Button, Card, SectionHeading } from "../ui";

const LEAD = "Run a DPDPA scan of your website and see what it collects. Your first 3 scans are free, and you sign in to start.";

/**
 * The "Scan your website" call to action: the DPDPA scanner, three free scans, through sign-in. Server-safe.
 * band: a full-width section, for /dpdpa. card: a compact card, for the end of the readiness results.
 * Both link to the scanner's start page, which signs the visitor in first.
 */
export function ScanBand({ variant = "band" }: { variant?: "band" | "card" }) {
  const action = (
    <Button href={appPath("/dpdpa/new")} variant="secondary" size="lg" data-scan-cta>
      Scan Your Website <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </Button>
  );
  if (variant === "card") {
    return (
      <Card as="section" className="flex flex-col gap-3" aria-labelledby="scan-card-title" data-scan="card">
        <h4 id="scan-card-title" className="m-0 font-display text-xl font-medium text-ink">
          Scan your website
        </h4>
        <p className="m-0 text-base text-text-muted">{LEAD}</p>
        <div>{action}</div>
      </Card>
    );
  }
  return (
    <Band tone="alt" id="scan" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-10">
        <SectionHeading as="h2" title="Scan your" accent="website." lead={LEAD} className="flex-[1_1_480px]" />
        {action}
      </div>
    </Band>
  );
}
