import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Newsreader, Space_Grotesk } from "next/font/google";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { SmoothScroll } from "../components/SmoothScroll";
import { InquiryModal } from "../components/InquiryModal";
import { ScaleOperationsBot } from "../components/ScaleOperationsBot";
import { Toast } from "../components/Toast";
import { InquiryModalProvider } from "../contexts/InquiryModalContext";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "../index.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], weight: ["500"], style: ["italic"], variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = {
  title: "PineBrook Technologies | AI Engineering, GCC & Advisory",
  description: "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
  keywords: ["PineBrook", "GCC setup", "AI automation", "digital advisory", "digital acceleration", "technology roadmaps", "precision engineering", "Uttarakhand tech ecosystem"],
  metadataBase: new URL("https://pinebrooktechnologies.com"),
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  authors: [{ name: "PineBrook Technologies", url: "https://pinebrooktechnologies.com/" }],
  creator: "PineBrook Technologies",
  publisher: "PineBrook Technologies",
  openGraph: {
    type: "website",
    siteName: "PineBrook Technologies",
    locale: "en_IN",
    title: "PineBrook Technologies | AI Engineering, GCC & Advisory",
    description: "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630,
        alt: "PineBrook Technologies",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PineBrook Technologies | AI Engineering, GCC & Advisory",
    description: "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
    images: ["https://pinebrooktechnologies.com/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "48x48" },
    ],
    apple: "/favicon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbfcfe",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://pinebrooktechnologies.com/#organization",
      "name": "PineBrook Technologies",
      "legalName": "PINEBROOK TECHNOLOGIES PVT LTD",
      "url": "https://pinebrooktechnologies.com/",
      "logo": { "@type": "ImageObject", "url": "https://pinebrooktechnologies.com/logo.webp", "width": 1254, "height": 1254 },
      "image": "https://pinebrooktechnologies.com/og-image.jpg",
      "description": "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
      "email": "info@pinebrooktechnologies.com",
      "areaServed": "Worldwide",
      "knowsAbout": [
        "Global Capability Centre (GCC) setup and operations",
        "Strategic digital advisory",
        "Business productivity engineering",
        "AI automation",
        "Managed IT operations",
        "DPDPA compliance"
      ],
      "founder": [
        { "@type": "Person", "name": "Anoop Singh", "jobTitle": "Founder and CEO" },
        { "@type": "Person", "name": "Shobhit Tiwari", "jobTitle": "Founder and COO" }
      ],
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "518, 519 CPL-1 Tower, 43-A, IT Park",
        "addressLocality": "Dehradun",
        "addressRegion": "Uttarakhand",
        "postalCode": "248001",
        "addressCountry": "IN"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "info@pinebrooktechnologies.com",
        "contactType": "customer service"
      },
      "sameAs": [
        "https://github.com/PineBrook",
        "https://www.linkedin.com/company/pinebrook-technologies"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://pinebrooktechnologies.com/#website",
      "name": "PineBrook Technologies",
      "url": "https://pinebrooktechnologies.com/",
      "inLanguage": "en-IN",
      "publisher": { "@id": "https://pinebrooktechnologies.com/#organization" }
    }
  ];

  return (
    <html lang="en-IN">
      <head>
        <link rel="preload" href="/logo.webp" as="image" type="image/webp" />
        <link rel="preload" href="/pinebrook_logo.webp" as="image" type="image/webp" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} ${newsreader.variable} min-h-screen bg-brand-surface selection:bg-brand-primary/30 selection:text-white`}>
        <InquiryModalProvider>
          <Navbar />
          <SmoothScroll>
            <div className="flex flex-col min-h-screen">
              <main className="flex-grow">
                {children}
              </main>
              <Footer />
            </div>
          </SmoothScroll>
          <div>
            <InquiryModal />
            <ScaleOperationsBot />
            <Toast />
            <Analytics />
            <SpeedInsights />
          </div>
        </InquiryModalProvider>
      </body>
    </html>
  );
}
