import { Clock, Mail, MapPin, MessageSquare } from "lucide-react";
import { Button, Card, GlassPanel, SectionHeading } from "@/components/ui";
import { CrossNav } from "./CrossNav";
import { InquiryForm } from "./site/InquiryForm";
import { INLINE_INQUIRY_ID } from "@/contexts/inquiry-ids";
import "./site/site.css";

const MAPS = "https://www.google.com/maps/search/?api=1&query=PineBrook+Technologies%2C+IT+Park%2C+Dehradun";

/**
 * /contact: the details on the left and the one inquiry form inline on the right. The form is the page's own, so Get in Touch in the header
 * scrolls to it instead of opening the dialog over it (see openModal in src/contexts/InquiryModalContext.tsx).
 */
export function ContactSection() {
  return (
    <>
      <div className="site-ground">
        <div className="site-contact">
          <div className="site-contact__head">
            <SectionHeading
              as="h1"
              title="Contact"
              accent="PineBrook."
              lead="Talk to our technology leadership about custom AI solutions, Global Capability Centres and strategic operational consulting."
            />
          </div>

          <div className="site-contact__grid">
            <div className="site-contact__side">
              <Card padding="lg">
                <div className="site-contact__fact">
                  <span className="site-contact__icon" aria-hidden="true"><MessageSquare size={22} /></span>
                  <div>
                    <h2 className="site-contact__title">Talk to a Specialist</h2>
                    <p className="site-contact__text">
                      Review your current bottlenecks and growth roadmap with veteran GCC architects and technology strategists. Tell us what you need and we reply within 24 business hours.
                    </p>
                    <Button className="site-contact__jump" variant="secondary" href={`#${INLINE_INQUIRY_ID}`}>Go to the Form</Button>
                  </div>
                </div>
              </Card>

              <Card padding="lg">
                <h2 className="site-contact__title">Direct Communication</h2>
                <ul className="site-contact__facts">
                  <li className="site-contact__fact">
                    <span className="site-contact__icon" aria-hidden="true"><Mail size={20} /></span>
                    <div>
                      <span className="site-contact__label">Email Inquiries</span>
                      <a href="mailto:info@pinebrooktechnologies.com" className="site-link site-contact__value">info@pinebrooktechnologies.com</a>
                    </div>
                  </li>
                  <li className="site-contact__fact">
                    <span className="site-contact__icon" aria-hidden="true"><MapPin size={20} /></span>
                    <div>
                      <span className="site-contact__label">Headquarters</span>
                      <p className="site-contact__value">
                        518, 519 CPL-1 Tower, 43-A, IT Park,
                        <br />
                        Dehradun, Uttarakhand, India 248001
                      </p>
                    </div>
                  </li>
                  <li className="site-contact__fact">
                    <span className="site-contact__icon" aria-hidden="true"><Clock size={20} /></span>
                    <div>
                      <span className="site-contact__label">Operating Hours</span>
                      <p className="site-contact__value">24/7 Managed Operations and Support</p>
                    </div>
                  </li>
                </ul>
              </Card>

              <Button variant="ghost" href={MAPS} target="_blank" rel="noopener noreferrer" icon={<MapPin size={18} />}>
                Get directions to our Dehradun office
              </Button>
            </div>

            <GlassPanel>
              <h2 className="site-contact__form-title">Send an Inquiry</h2>
              <p className="site-contact__form-lead">Fill out the details below and an executive partner will reach out within 24 business hours.</p>
              <InquiryForm variant="inline" />
            </GlassPanel>
          </div>
        </div>
      </div>

      <CrossNav
        title="Discover our capabilities and vision"
        items={[
          { href: "/capabilities", title: "Capabilities", body: "Strategic digital advisory, Global Capability Centre (GCC), and business productivity engineering.", cta: "Explore Capabilities" },
          { href: "/industries", title: "Industries", body: "Built for financial services, healthcare analytics, manufacturing, pharma distribution, and mid-market leaders.", cta: "Explore Industries" },
          { href: "/mission", title: "Our Mission", body: "Redefining global delivery with high-altitude regional talent in Uttarakhand and world-class enterprise governance.", cta: "Explore Mission" },
        ]}
      />
    </>
  );
}
