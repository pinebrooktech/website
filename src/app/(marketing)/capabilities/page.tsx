import type { Metadata } from "next";
import { CorePillars } from "@/components/CorePillars";
import { Faq } from "@/components/dpdpa/ui";
import { faqLd, type FaqItem } from "@/lib/seo/dpdpa";

// Answers use only facts already published on this page.
const faqs: FaqItem[] = [
  {
    q: "What is a Global Capability Centre (GCC)?",
    a: "A Global Capability Centre is an extension of your technology team, staffed with skilled professionals and run with optimised costs and enterprise-level governance. PineBrook's GCC service covers managed IT and cloud operations, service desk and infrastructure, application support, vendor management, and governance and reporting.",
  },
  {
    q: "What results does PineBrook's GCC service target?",
    a: "PineBrook lists 30-40% cost reduction and 98% SLA compliance among the key outcomes of its GCC service, along with improved reliability, vendor consolidation and access to skilled talent. Delivery runs in five steps: assess, transition, stabilize, optimize and automate.",
  },
  {
    q: "What does Strategic Digital Advisory include?",
    a: "It gives organisations technology leadership without a full-time CIO. The work covers technology strategy, digital transformation, fractional CIO advisory, vendor governance and execution oversight. It suits organisations that are growing, modernising, changing vendors or making major technology investments.",
  },
  {
    q: "What is Business Productivity Engineering?",
    a: "It is the redesign of workflows, automation of repetitive tasks, digitisation of operations and use of AI to remove manual effort, so teams can focus on higher-value work. PineBrook lists a 20-50% productivity boost among the key outcomes.",
  },
  {
    q: "Who are these services for?",
    a: "Advisory suits organisations going through growth, modernisation or vendor changes. The GCC service suits organisations with rising IT costs, fragmented vendors or capacity limits. Productivity Engineering suits teams held back by manual processes, slow execution cycles or workflow bottlenecks.",
  },
  {
    q: "Where are PineBrook's delivery teams based?",
    a: "PineBrook delivers from its centres in Uttarakhand, India, and its office is in Dehradun. The company builds regional teams that work to the SLAs, security and discipline global organisations expect.",
  },
];

export const metadata: Metadata = {
  title: "Capabilities | PineBrook Technologies",
  description: "Explore PineBrook's strategic digital advisory, Global Capability Centre, and business productivity engineering capabilities.",
  robots: "index, follow",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/capabilities",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/capabilities",
    title: "Capabilities | PineBrook Technologies",
    description: "Explore PineBrook's strategic digital advisory, Global Capability Centre, and business productivity engineering capabilities.",
    images: [{ url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630, alt: "PineBrook Capabilities" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Capabilities | PineBrook Technologies",
    description: "Explore PineBrook's strategic digital advisory, Global Capability Centre, and business productivity engineering capabilities.",
    images: ["https://pinebrooktechnologies.com/og-image.jpg"],
  },
};

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://pinebrooktechnologies.com/" },
        { "@type": "ListItem", position: 2, name: "Capabilities", item: "https://pinebrooktechnologies.com/capabilities" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Capabilities | PineBrook Technologies",
      url: "https://pinebrooktechnologies.com/capabilities",
      description: "Explore PineBrook's strategic digital advisory, Global Capability Centre, and business productivity engineering capabilities.",
    },
  ];

  const services = [
    { name: "Strategic Digital Advisory", id: "advisory", description: "Technology strategy, digital transformation, fractional CIO advisory, vendor governance and execution oversight." },
    { name: "Global Capability Centre (GCC)", id: "gcc", description: "Managed IT and cloud operations, service desk and infrastructure, application support, vendor management, and governance and reporting." },
    { name: "Business Productivity Engineering", id: "productivity", description: "Workflow automation, process digitization, AI-powered workflows, operational dashboards and automation accelerators." },
  ].map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    url: `https://pinebrooktechnologies.com/capabilities#${s.id}`,
    description: s.description,
    provider: { "@id": "https://pinebrooktechnologies.com/#organization" },
    areaServed: "Worldwide",
  }));

  return (
    <div className="bg-[image:var(--backdrop)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([...jsonLd, ...services, faqLd(faqs)]) }} />
      <CorePillars />
      <Faq id="faq" title="Capabilities, answered" items={faqs} />
    </div>
  );
}
