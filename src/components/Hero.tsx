import { Button } from "./ui";
import { ServiceStream } from "./hero/ServiceStream";
import { ONBOARD } from "@/lib/onboard";
import { TESTIMONIALS } from "@/lib/testimonials";

const voice = TESTIMONIALS[0];

export function Hero() {
  return (
    <section className="hero" data-theme="dark" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            Your Technology Partner for Business Growth
          </h1>
          <p className="hero__lead">
            We build capability centres, automate operations with AI, and get your data handling ready for India&rsquo;s DPDP Act.
          </p>
          <div className="hero__action">
            <Button id="hero-readiness-btn" href={ONBOARD.readiness} size="lg" variant="primary" className="hero__cta">
              Start the Readiness Check
            </Button>
            <p className="hero__note">Free, with a result for each area of the Act.</p>
          </div>
        </div>

        <ServiceStream className="hero__stream" />

        <figure className="hero__voice">
          <blockquote>
            <p>{voice.quote}</p>
          </blockquote>
          <figcaption>
            <strong>{voice.name}</strong>
            {voice.place ? <span>{voice.place}</span> : null}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
