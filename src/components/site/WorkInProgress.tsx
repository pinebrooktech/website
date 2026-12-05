import { Cog } from "lucide-react";
import { Button, SectionHeading } from "@/components/ui";
import { Logo } from "./Logo";
import { SlimFooter } from "./Footer";
import { TrustLogos } from "./Trust";
import "./site.css";

export function WorkInProgress() {
  return (
    <div className="site-wip">
      <header className="site-wip__head">
        <Logo eager />
      </header>
      <main className="site-wip__main">
        <div className="site-wip__panel">
          <div className="site-wip__trust">
            <TrustLogos />
          </div>
          <span className="site-wip__gears" aria-hidden="true">
            <Cog className="site-wip__gear site-wip__gear--large" size={92} strokeWidth={1.5} />
            <Cog className="site-wip__gear site-wip__gear--small" size={56} strokeWidth={1.5} />
          </span>
          <SectionHeading
            as="h1"
            align="center"
            title="Work in progress"
            lead="We are still building this part of PineBrook. Check back soon, or head to the main site in the meantime."
          />
          <div className="site-wip__actions">
            <Button href="/" size="lg">Back to Home</Button>
            <Button href="/contact" size="lg" variant="secondary">Contact us</Button>
          </div>
        </div>
      </main>
      <SlimFooter />
    </div>
  );
}
