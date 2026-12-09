import type { Metadata } from "next";
import { Industries } from "@/components/Industries";
import { Faq } from "@/components/dpdpa/ui";
import { faqLd, type FaqItem } from "@/lib/seo/dpdpa";

const faqs: FaqItem[] = [
  {
    q: "Which industries does PineBrook serve?",
    a: "PineBrook works with healthcare analytics, global manufacturing, pharma distribution and global mid-market organisations. In each case it provides managed operations, AI automation and technology leadership.",
  },
  {
    q: "What does PineBrook do for healthcare analytics organisations?",
    a: "It modernises legacy data systems to meet strict SLAs, building automated data pipelines that remove reporting latency and give HIPAA-compliant operational visibility. PineBrook reports outcomes such as zero data latency incidents, 42% cost savings and 3x processing speed.",
  },
  {
    q: "How does PineBrook help global manufacturers?",
    a: "It consolidates fragmented vendor environments into a unified Global Capability Centre and standardises service delivery across facilities. PineBrook reports 98% SLA compliance, predictable IT spend and a 60% reduction in tickets.",
  },
  {
    q: "What does PineBrook do for pharma distributors?",
    a: "It applies AI productivity engineering to automate high-volume manual order and document processing. PineBrook reports an 85% productivity gain, an error rate below 0.1% and 40 full-time roles freed up.",
  },
  {
    q: "What if I am not sure which model fits my sector?",
    a: "PineBrook starts with a diagnostic. Request one from your free PineBrook workspace: use Get Started on the Industries page and choose the problem you want looked at.",
  },
];

export const metadata: Metadata = {
  title: "Industries: Healthcare, Manufacturing & Pharma | PineBrook",
  description: "Managed operations, AI automation and technology leadership for healthcare analytics, manufacturing, pharma distribution and mid-market companies.",
  robots: "index, follow",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/industries",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/industries",
    title: "Industries: Healthcare, Manufacturing & Pharma | PineBrook",
    description: "Managed operations and AI automation for healthcare analytics, global manufacturing, pharma distribution, and mid-market companies.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630,
        alt: "PineBrook Industries",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Industries: Healthcare, Manufacturing & Pharma | PineBrook",
    description: "Tailored IT operations and AI engineering for healthcare analytics, global manufacturing, pharma distribution, and mid-market companies.",
    images: ["https://pinebrooktechnologies.com/og-image.jpg"],
  },
};

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://pinebrooktechnologies.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Industries",
          "item": "https://pinebrooktechnologies.com/industries"
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "Industry-Specific Technology & AI Engineering",
      "provider": {
        "@type": "Organization",
        "name": "PineBrook Technologies",
        "url": "https://pinebrooktechnologies.com/"
      },
      "serviceType": "Managed Operations & AI Automation",
      "areaServed": "Global",
      "description": "Tailored Global Capability Centre (GCC) models, workflow automation, and digital advisory for healthcare analytics, global manufacturing, pharma distribution, and mid-market companies."
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Industries: Healthcare, Manufacturing & Pharma | PineBrook",
      "url": "https://pinebrooktechnologies.com/industries",
      "description": "Managed operations, AI automation and technology leadership for healthcare analytics, manufacturing, pharma distribution and mid-market companies."
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([...jsonLd, faqLd(faqs)]) }}
      />
      <Industries />
      <Faq id="faq" title="Industries, answered" items={faqs} />
    </>
  );
}
