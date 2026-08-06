import type { Metadata } from "next";
import { CorePillars } from "../../components/CorePillars";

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
    images: [{ url: "https://pinebrooktechnologies.com/logo.webp", width: 800, height: 800, alt: "PineBrook Capabilities" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Capabilities | PineBrook Technologies",
    description: "Explore PineBrook's strategic digital advisory, Global Capability Centre, and business productivity engineering capabilities.",
    images: ["https://pinebrooktechnologies.com/logo.webp"],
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CorePillars />
    </>
  );
}
