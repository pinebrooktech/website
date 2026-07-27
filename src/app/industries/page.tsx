import type { Metadata } from "next";
import { Industries } from "../../components/Industries";

export const metadata: Metadata = {
  title: "Industries | PineBrook",
  description: "PineBrook delivers managed operations, AI automation, and technology leadership for financial services, healthcare, technology, and logistics sectors.",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/industries",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/industries",
    title: "Industries | PineBrook",
    description: "Built for the industries that cannot afford friction — financial services, healthcare, technology, and logistics.",
    images: [{ url: "https://pinebrooktechnologies.com/logo.webp" }],
  },
};

export default function Page() {
  return (
    <div>
      <Industries />
    </div>
  );
}
