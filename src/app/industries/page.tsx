import type { Metadata } from "next";
import { Industries } from "../../components/Industries";

export const metadata: Metadata = {
  title: "Industries | PineBrook Technologies",
  description: "PineBrook delivers managed operations, AI automation, and technology leadership for financial services, healthcare, technology, and logistics sectors.",
  robots: "index, follow",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/industries",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/industries",
    title: "Industries | PineBrook Technologies",
    description: "Built for the industries that cannot afford friction — financial services, healthcare, technology, and logistics.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/logo.webp",
        width: 800,
        height: 800,
        alt: "PineBrook Industries",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Industries | PineBrook Technologies",
    description: "Tailored IT operations and AI engineering for Financial Services, Healthcare, Technology, and Logistics.",
    images: ["https://pinebrooktechnologies.com/logo.webp"],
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
      "description": "Tailored Global Capability Centre (GCC) models, workflow automation, and digital advisory for financial services, healthcare, tech, and logistics."
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Industries | PineBrook Technologies",
      "url": "https://pinebrooktechnologies.com/industries",
      "description": "PineBrook delivers managed operations, AI automation, and technology leadership for financial services, healthcare, technology, and logistics sectors."
    }
  ];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Industries />
    </div>
  );
}
