import { Button } from "./ui";
import { ProblemStream } from "./hero/ProblemStream";
import { Preview } from "./ReadinessPreview";
import { ScanCta } from "./hero/ScanCta";
import { ScrollCue } from "./hero/ScrollCue";
import { ONBOARD } from "@/lib/onboard";

// Hero: 60% mist field, 30% navy type, stones and lines, 10% brand blue for the stream and the action.
// The h1 below is fixed copy and markup. Do not change it.
export function Hero() {
  return (
    <section className="hero" data-theme="light" aria-labelledby="hero-title">
      <div className="hero__glow" data-speed="clamp(0.8)" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__intro">
          <h1 id="hero-title" className="hero__title">
            <span>Your Solutions Partner</span> <span>for Business Growth</span>
          </h1>
          <p className="hero__lead">
            Compliance gaps, manual work, and ageing systems.
            <br />
            PineBrook finds the cause, builds the fix and keeps it running.
          </p>
        </div>
        <ProblemStream
          aside={<Preview />}
          cta={
            <>
              <Button id="hero-readiness-btn" href={ONBOARD.start} size="lg" variant="primary" className="hero__cta">
                Start the Readiness Check
              </Button>
              <ScanCta />
            </>
          }
        />
      </div>
      <ScrollCue href="#starting-points" />
    </section>
  );
}
