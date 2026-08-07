import type { Metadata } from "next";
import { Story } from "../../components/Story";

export const metadata: Metadata = {
  title: "Mission | PineBrook Technologies",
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
    title: "Mission | PineBrook Technologies",
    description: "High altitude talent. Global scale delivery.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/logo.webp",
        width: 800,
        height: 800,
        alt: "PineBrook Mission",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mission | PineBrook Technologies",
    description: "Discover PineBrook's mission to combine regional tech talent with global scale delivery.",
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
          "name": "Mission",
          "item": "https://pinebrooktechnologies.com/mission"
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Mission | PineBrook Technologies",
      "url": "https://pinebrooktechnologies.com/mission",
      "description": "Discover PineBrook's mission to combine regional tech talent with global scale delivery, driving operational excellence and AI productivity."
    }
  ];

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Story />
    </main>
  );
}
