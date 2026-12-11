"use client";

import { Button, SectionHeading } from "@/components/ui";
import { appPath } from "@/lib/paths";
import "./site.css";

export function NotFoundPage() {
  return (
    <div className="site-ground">
      <section className="site-nf">
        <div className="site-nf__panel">
          <p className="site-nf__code">404</p>
          <SectionHeading as="h1" align="center" title="Looks like you're" accent="off-grid." lead="This page doesn't exist. Head back to the start, check your DPDPA readiness, or open your workspace." />
          <div className="site-nf__actions">
            <Button href="/" size="lg">Back to Home</Button>
            <Button href="/dpdpa" size="lg" variant="secondary">Explore DPDPA</Button>
            <Button size="lg" variant="ghost" href={appPath("/home")}>Open Workspace</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
