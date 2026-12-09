import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Contact PineBrook: Discovery Call or Enquiry | PineBrook",
  description: "Contact PineBrook Technologies: open a free workspace to request custom AI solutions, GCC setup or digital advisory, or send us a message.",
  robots: "index, follow",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/contact",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/contact",
    title: "Contact PineBrook: Discovery Call or Enquiry | PineBrook",
    description: "Contact PineBrook Technologies. Connect with our engineering and advisory leadership.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630,
        alt: "Contact PineBrook Technologies",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact PineBrook: Discovery Call or Enquiry | PineBrook",
    description: "Connect with our engineering and advisory leadership to scale your business.",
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
          "name": "Contact",
          "item": "https://pinebrooktechnologies.com/contact"
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "name": "Contact PineBrook: Discovery Call or Enquiry | PineBrook",
      "url": "https://pinebrooktechnologies.com/contact",
      "description": "Contact PineBrook Technologies for AI Engineering, Global Operations & Advisory.",
      "mainEntity": {
        "@type": "Organization",
        "name": "PineBrook Technologies",
        "url": "https://pinebrooktechnologies.com/",
        "logo": "https://pinebrooktechnologies.com/logo.webp",
        "contactPoint": {
          "@type": "ContactPoint",
          "email": "info@pinebrooktechnologies.com",
          "contactType": "customer service"
        },
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "518, 519 CPL-1 Tower, 43-A, IT Park",
          "addressLocality": "Dehradun",
          "addressRegion": "Uttarakhand",
          "postalCode": "248001",
          "addressCountry": "IN"
        }
      }
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ContactSection />
    </>
  );
}
