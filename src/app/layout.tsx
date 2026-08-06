import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { InquiryModalProvider } from "../contexts/InquiryModalContext";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "../index.css";

const InquiryModal = dynamic(() => import("../components/InquiryModal").then((mod) => mod.InquiryModal));
const Toast = dynamic(() => import("../components/Toast").then((mod) => mod.Toast));

export const metadata: Metadata = {
  title: "AI Engineering, Global Operations & Advisory | PineBrook",
  description: "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks.",
  keywords: ["PineBrook", "GCC setup", "AI automation", "digital advisory", "digital acceleration", "technology roadmaps", "precision engineering", "Uttarakhand tech ecosystem"],
  robots: "index, follow",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/",
    title: "AI Engineering, Global Operations & Advisory | PineBrook",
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
    title: "AI Engineering, Global Operations & Advisory | PineBrook",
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
      "name": "AI Engineering, Global Operations & Advisory | PineBrook",
      "url": "https://pinebrooktechnologies.com/",
      "description": "PineBrook builds offshore Global Capability Centers (GCC) and custom AI solutions. We deliver strategic digital advisory to remove bottlenecks."
    }
  ];

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
        <link rel="preload" href="/logo.webp" as="image" type="image/webp" />
        <link rel="preload" href="/pinebrook_logo.webp" as="image" type="image/webp" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Developer tools blocker script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== "undefined") {
                window.addEventListener("contextmenu", (e) => e.preventDefault());
                window.addEventListener("keydown", (e) => {
                  if (e.key === "F12") e.preventDefault();
                  if (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j" || e.key === "C" || e.key === "c")) e.preventDefault();
                  if (e.ctrlKey && (e.key === "U" || e.key === "u")) e.preventDefault();
                });
              }
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-brand-surface selection:bg-brand-primary/30 selection:text-white">
        <InquiryModalProvider>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <InquiryModal />
            <Toast />
            <Analytics />
            <SpeedInsights />
          </div>
        </InquiryModalProvider>
      </body>
    </html>
  );
}
