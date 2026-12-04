import { Button } from "./ui";
import { ServiceStream } from "./hero/ServiceStream";
import { ONBOARD } from "@/lib/onboard";
import { TESTIMONIALS, type Testimonial } from "@/lib/testimonials";

function Voice({ voice, className }: { voice: Testimonial; className: string }) {
  return (
    <figure className={`hero__voice ${className}`}>
      <blockquote>
        <p>{voice.quote}</p>
      </blockquote>
      <figcaption>
        <strong>{voice.name}</strong>
        <span>{voice.place ?? voice.role}</span>
      </figcaption>
    </figure>
  );
}

export function Hero() {
  return (
    <section className="hero" data-theme="dark" aria-labelledby="hero-title">
      <div className="hero__inner">
        <h1 id="hero-title" className="hero__title">
          <span>Your Technology Partner</span> <span>for Business Growth</span>
        </h1>
        <ServiceStream
          aside={<Voice voice={TESTIMONIALS[0]} className="hero__voice--start" />}
          cta={
            <Button id="hero-readiness-btn" href={ONBOARD.readiness} size="lg" variant="primary" className="hero__cta">
              Start the Readiness Check
            </Button>
          }
          foot={<Voice voice={TESTIMONIALS[1]} className="hero__voice--end" />}
        />
      </div>
    </section>
  );
}
