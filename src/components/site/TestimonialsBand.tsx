import { Band, SectionHeading } from "../ui";
import { Testimonials } from "./Testimonials";

/** What customers say, as a band for Home and /dpdpa: the same carousel the sign-in page shows. */
export function TestimonialsBand() {
  return (
    <Band id="testimonials" className="scroll-mt-24" aria-label="Customer testimonials">
      <div className="flex flex-col gap-10">
        <SectionHeading as="h2" title="What our customers" accent="say." />
        <Testimonials />
      </div>
    </Band>
  );
}
