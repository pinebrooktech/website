import type { Metadata } from "next";

export const SITE = "https://pinebrooktechnologies.com";
const IMAGE = `${SITE}/logo.webp`;

/** Metadata for every /dpdpa page: canonical, Open Graph and Twitter card in one place. */
export function dpdpaMetadata({
  title,
  description,
  path,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const full = `${title} | PineBrook Technologies`;
  const url = `${SITE}${path}`;
  return {
    title: full,
    description,
    robots: { index, follow: true },
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: full, description, images: [{ url: IMAGE, width: 800, height: 800, alt: title }] },
    twitter: { card: "summary_large_image", title: full, description, images: [IMAGE] },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE}${c.path === "/" ? "/" : c.path}`,
    })),
  };
}

export function serviceLd({ name, path, description }: { name: string; path: string; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    serviceType: "Data protection compliance",
    provider: { "@type": "Organization", name: "PineBrook Technologies", url: `${SITE}/` },
    areaServed: "IN",
    url: `${SITE}${path}`,
    description,
  };
}

export type FaqItem = { q: string; a: string; more?: string; pending?: boolean };

/** FAQPage markup built from the same array that renders the page, skipping unreviewed answers. */
export function faqLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items
      .filter((i) => !i.pending)
      .map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.more ? `${i.a} ${i.more}` : i.a } })),
  };
}
