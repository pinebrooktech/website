import type { Metadata } from "next";
import { Story } from "@/components/Story";

export const metadata: Metadata = {
  title: "Mission: Regional Tech Talent, Global Delivery | PineBrook",
  description: "Discover PineBrook's mission to combine regional tech talent with global scale delivery, driving operational excellence and AI productivity.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://pinebrooktechnologies.com/mission",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/mission",
    title: "Mission: Regional Tech Talent, Global Delivery | PineBrook",
    description: "High altitude talent. Global scale delivery.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630,
        alt: "PineBrook Mission",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mission: Regional Tech Talent, Global Delivery | PineBrook",
    description: "Discover PineBrook's mission to combine regional tech talent with global scale delivery.",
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
          "name": "Mission",
          "item": "https://pinebrooktechnologies.com/mission"
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Mission: Regional Tech Talent, Global Delivery | PineBrook",
      "url": "https://pinebrooktechnologies.com/mission",
      "description": "Discover PineBrook's mission to combine regional tech talent with global scale delivery, driving operational excellence and AI productivity."
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Story />
    </>
  );
}
