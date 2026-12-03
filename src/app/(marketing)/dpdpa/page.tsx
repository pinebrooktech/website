import type { Metadata } from "next";
import { DpdpaHub } from "../../components/dpdpa/DpdpaHub";

const title = "DPDPA Compliance | PineBrook Technologies";
const description =
  "DPDPA compliance for every sector and size: data mapping, consent and rights-request implementation, and ongoing governance. Take the free readiness assessment.";
const url = "https://pinebrooktechnologies.com/dpdpa";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    url,
    title,
    description,
    images: [{ url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630, alt: "PineBrook DPDPA" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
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
        { "@type": "ListItem", position: 2, name: "DPDPA", item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "DPDPA Compliance",
      serviceType: "Data protection compliance",
      provider: { "@type": "Organization", name: "PineBrook Technologies", url: "https://pinebrooktechnologies.com/" },
      areaServed: "IN",
      url,
      description,
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DpdpaHub />
    </>
  );
}
