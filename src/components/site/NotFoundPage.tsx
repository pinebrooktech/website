"use client";

import { Button, SectionHeading } from "@/components/ui";
import { useInquiryModal } from "@/contexts/InquiryModalContext";
import "./site.css";

/** The website's "page not found": a way back to Home and DPDPA, and Get in Touch. The header and footer come from the layout around it. */
export function NotFoundPage() {
  const { openModal } = useInquiryModal();
  return (
    <div className="site-ground">
      <section className="site-nf">
        <div className="site-nf__panel">
          <p className="site-nf__code">404</p>
          <SectionHeading as="h1" align="center" title="Looks like you're" accent="off-grid." lead="This page is off the map. Head back to the start, check how ready you are for the DPDP Act, or tell us what you were looking for." />
          <div className="site-nf__actions">
            <Button href="/" size="lg">Back to Home</Button>
            <Button href="/dpdpa" size="lg" variant="secondary">Explore DPDPA</Button>
            <Button size="lg" variant="ghost" onClick={() => openModal()}>Get in Touch</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
