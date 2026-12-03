import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Hero } from "@/components/Hero";

const Statistics = dynamic(() => import("@/components/Statistics").then((mod) => mod.Statistics));
const ExecutionGap = dynamic(() => import("@/components/ExecutionGap").then((mod) => mod.ExecutionGap));
const Comparison = dynamic(() => import("@/components/Comparison").then((mod) => mod.Comparison));
const AIProductivity = dynamic(() => import("@/components/AIProductivity").then((mod) => mod.AIProductivity));
const LeadOffer = dynamic(() => import("@/components/LeadOffer").then((mod) => mod.LeadOffer));
const DpdpaBand = dynamic(() => import("@/components/DpdpaBand").then((mod) => mod.DpdpaBand));
const TestimonialsBand = dynamic(() => import("@/components/site/TestimonialsBand").then((mod) => mod.TestimonialsBand));
const TrustBand = dynamic(() => import("@/components/site/TrustBand").then((mod) => mod.TrustBand));
const CaseStudies = dynamic(() => import("@/components/CaseStudies").then((mod) => mod.CaseStudies));

const home = {
  title: "PineBrook Technologies | AI Engineering, GCC & Advisory",
  description: "PineBrook builds Global Capability Centers (GCC) and custom AI solutions, and helps organisations become DPDPA compliant with a free readiness assessment.",
};

export const metadata: Metadata = {
  description: home.description,
  alternates: { canonical: "https://pinebrooktechnologies.com/" },
  openGraph: {
    type: "website",
    siteName: "PineBrook Technologies",
    locale: "en_IN",
    url: "https://pinebrooktechnologies.com/",
    title: home.title,
    description: home.description,
    images: [{ url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630, alt: "PineBrook Technologies" }],
  },
};

const homeLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://pinebrooktechnologies.com/#webpage",
  name: home.title,
  url: "https://pinebrooktechnologies.com/",
  description: home.description,
  inLanguage: "en-IN",
  isPartOf: { "@id": "https://pinebrooktechnologies.com/#website" },
  about: { "@id": "https://pinebrooktechnologies.com/#organization" },
  mentions: [
    { "@type": "Service", name: "DPDPA Compliance", url: "https://pinebrooktechnologies.com/dpdpa" },
    { "@type": "WebPage", name: "DPDPA readiness assessment", url: "https://pinebrooktechnologies.com/dpdpa/readiness" },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeLd) }} />
      <Hero />
      <Statistics />
      <DpdpaBand />
      <ExecutionGap />
      <Comparison />
      <AIProductivity />
      <TestimonialsBand />
      <TrustBand />
      <LeadOffer />
      {/* <CaseStudies /> */}
    </>
  );
}
