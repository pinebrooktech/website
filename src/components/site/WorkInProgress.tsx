import { Hammer, Wrench } from "lucide-react";
import { Button, SectionHeading } from "@/components/ui";
import { Logo } from "./Logo";
import { SlimFooter } from "./Footer";
import "./site.css";

export function WorkInProgress() {
  return (
    <div className="site-wip">
      <header className="site-wip__head">
        <Logo eager />
      </header>
      <main className="site-wip__main">
        <div className="site-wip__panel">
          <span className="site-wip__tools" aria-hidden="true">
            <Hammer size={64} strokeWidth={1.5} />
            <Wrench size={64} strokeWidth={1.5} className="site-wip__wrench" />
          </span>
          <SectionHeading
            as="h1"
            align="center"
            eyebrow="Work in progress"
            title="This page is"
            accent="under construction."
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
