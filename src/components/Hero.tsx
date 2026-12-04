import { Button } from "./ui";
import { ServiceStream } from "./hero/ServiceStream";
import { VoiceCarousel } from "./hero/VoiceCarousel";
import { ONBOARD } from "@/lib/onboard";
import { TESTIMONIALS } from "@/lib/testimonials";

export function Hero() {
  return (
    <section className="hero" data-theme="dark" aria-labelledby="hero-title">
      <div className="hero__inner">
        <h1 id="hero-title" className="hero__title">
          <span>Your Technology Partner</span> <span>for Business Growth</span>
        </h1>
        <ServiceStream
          aside={<VoiceCarousel voices={TESTIMONIALS} delay={12000} />}
          cta={
            <Button id="hero-readiness-btn" href={ONBOARD.readiness} size="lg" variant="primary" className="hero__cta">
              Start the Readiness Check
            </Button>
          }
        />
      </div>
    </section>
  );
}
