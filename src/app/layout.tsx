import type { Metadata } from "next";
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
  robots: "index, follow",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/",
    title: "PineBrook Technologies | AI Engineering, GCC & Advisory",
    description: "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
    images: [
      {
        url: "https://pinebrooktechnologies.com/logo.webp",
        width: 800,
        height: 800,
        alt: "PineBrook Technologies",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PineBrook Technologies | AI Engineering, GCC & Advisory",
    description: "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
    images: ["https://pinebrooktechnologies.com/logo.webp"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "48x48" },
    ],
    apple: "/favicon.png",
  },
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
      "name": "PineBrook Technologies",
      "legalName": "PINEBROOK TECHNOLOGIES PVT LTD",
      "url": "https://pinebrooktechnologies.com/",
      "logo": "https://pinebrooktechnologies.com/logo.webp",
      "description": "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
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
      "name": "PineBrook Technologies",
      "url": "https://pinebrooktechnologies.com/"
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "PineBrook Technologies | AI Engineering, GCC & Advisory",
      "url": "https://pinebrooktechnologies.com/",
      "description": "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks."
    }
  ];

  return (
    <html lang="en">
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
