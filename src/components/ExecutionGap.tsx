"use client";

import { ArrowRight } from "lucide-react";
import { Band, Card, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { ServiceIcon } from "./site/ServiceIcon";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";
import { ONBOARD } from "@/lib/onboard";

/*
  The solution cards: the catalogue's nine problems (lib/services/catalogue.ts), the same list the footer's Solutions links and the
  workspace's Services page read. Each card's id is its slug, so a footer link lands on its card. A card is one link into the workspace's
  request form with that service chosen: a signed-out visitor signs in (or creates an account) on the way and lands on the form.
*/
export function ExecutionGap() {
  return (
    <Band tone="alt" id="solutions" className="overflow-hidden">
      <Reveal>
        <SectionHeading
          align="center"
          title="Great strategies need"
          accent="great execution."
          lead="Most organisations know where they want to go. Day-to-day operations are what hold them back. Pick the problem you have; we turn the plan into working systems."
          className="max-w-[56rem]"
        />
      </Reveal>

      <ul className="mx-0 mt-16 mb-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
        {PROBLEMS.map((item, index) => (
          <Reveal as="li" key={item.title} id={slugOf(item.title)} delay={index * 0.05} className="flex scroll-mt-28">
            <Card
              as="a"
              href={ONBOARD.request(slugOf(item.title))}
              interactive
              className="group flex min-h-[200px] w-full flex-col items-start justify-between gap-6 text-left no-underline"
            >
              <span className="flex flex-col items-start gap-4">
                <ServiceIcon icon={item.icon} className="h-8 w-8 text-primary" />
                <span className="font-display text-xl font-semibold leading-snug text-ink">{item.title}</span>
                <span className="text-[15px] leading-relaxed text-text">{item.solution}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-link group-hover:underline">
                Request This Service <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Card>
          </Reveal>
        ))}
      </ul>
    </Band>
  );
}
