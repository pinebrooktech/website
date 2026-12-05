import { Button } from "./ui";
import { ServiceStream } from "./hero/ServiceStream";
import { VoiceCarousel } from "./hero/VoiceCarousel";
import { ONBOARD } from "@/lib/onboard";
import { TESTIMONIALS } from "@/lib/testimonials";

// Hero: 60% mist field, 30% navy type, stones and lines, 10% brand blue for the stream and the action.
export function Hero() {
  return (
    <section className="hero" data-theme="light" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__intro">
          <h1 id="hero-title" className="hero__title">
            <span>We fix what slows</span> <span>your business down.</span>
          </h1>
          <p className="hero__lead">
            Compliance gaps, manual work, ageing systems, stretched teams. PineBrook finds the cause, builds the fix and keeps it running.
          </p>
        </div>
        <ServiceStream
          aside={<VoiceCarousel voices={TESTIMONIALS} delay={12000} />}
          cta={
            <Button id="hero-readiness-btn" href={ONBOARD.readiness} size="lg" variant="primary" className="hero__cta">
              Start the Readiness Check
            </Button>
          }
          note={
            <>
              <p className="hero__note">Free DPDPA check: answer 21 questions, see your gaps by area.</p>
              <p className="hero__client">
                Already a client? <a href={ONBOARD.start}>Open your workspace</a>
              </p>
            </>
          }
        />
      </div>
    </section>
  );
}
