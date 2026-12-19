import { Button } from "./ui";
import { CountUp } from "./CountUp";
import { ProblemStream } from "./hero/ProblemStream";
import { Preview } from "./ReadinessPreview";
import { ScanCta } from "./hero/ScanCta";
import { ScrollCue } from "./hero/ScrollCue";
import { ONBOARD } from "@/lib/onboard";

const stats = [
  { value: "25+", label: "Years of experience" },
  { value: "50%", label: "Productivity gain" },
  { value: "500+", label: "Target organisations" },
  { value: "12+", label: "Global projects" },
];

// Hero: 60% mist field, 30% navy type, stones and lines, 10% brand blue for the stream and the action.
export function Hero() {
  return (
    <section className="hero" data-theme="light" aria-labelledby="hero-title">
      <div className="hero__glow" data-speed="clamp(0.8)" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__intro">
          <h1 id="hero-title" className="hero__title">
            <span>One Partner for Compliance,</span> <span>Automation and Modern IT.</span>
          </h1>
          <p className="hero__lead">
            Get your free DPDPA score in 60 seconds.
            <br />
            We find the cause, build the fix and keep it running.
          </p>
        </div>
        <ProblemStream
          aside={<Preview />}
          cta={
            <>
              <Button id="hero-readiness-btn" href={ONBOARD.start} size="lg" variant="primary" className="hero__cta">
                Get Started
              </Button>
              <ScanCta />
            </>
          }
        />
        <dl className="hero__stats" aria-label="PineBrook in numbers">
          {stats.map((stat) => (
            <div key={stat.label} className="hero__stat">
              <dt>{stat.label}</dt>
              <dd>
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <ScrollCue href="#starting-points" />
    </section>
  );
}
