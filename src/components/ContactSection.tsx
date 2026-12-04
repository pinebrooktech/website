import { Clock, Mail, MapPin, MessageSquare } from "lucide-react";
import { Button, Card, GlassPanel, SectionHeading } from "@/components/ui";
import { CrossNav } from "./CrossNav";
import { InquiryForm } from "./site/InquiryForm";
import { ONBOARD } from "@/lib/onboard";
import "./site/site.css";

/** The inquiry form's container: the "Send a Message Instead" link jumps here. */
const FORM_ID = "inquiry";
const MAPS = "https://www.google.com/maps/search/?api=1&query=PineBrook+Technologies%2C+IT+Park%2C+Dehradun";

/**
 * /contact: the details on the left and the website's one remaining form on the right. Every other call to action on the site opens the
 * workspace instead of a form.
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
                    <h2 className="site-contact__title">Start in your workspace</h2>
                    <p className="site-contact__text">
                      The fastest route: sign in with your work email, pick the problem you want solved, and follow every reply from our senior team in one place. No forms to chase.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button href={ONBOARD.request()}>Get Started</Button>
                      <Button className="site-contact__jump" variant="secondary" href={`#${FORM_ID}`}>Send a Message Instead</Button>
                    </div>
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
              <h2 className="site-contact__form-title">Or send us a message</h2>
              <p className="site-contact__form-lead">Prefer not to sign in? Leave your details and a partner replies within one business day.</p>
              <div id={FORM_ID}>
                <InquiryForm />
              </div>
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
