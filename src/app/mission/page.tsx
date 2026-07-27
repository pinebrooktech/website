import type { Metadata } from "next";
import { Story } from "../../components/Story";

export const metadata: Metadata = {
  title: "Mission | PineBrook",
  description: "Discover PineBrook's mission to combine regional tech talent with global scale delivery, driving operational excellence and AI productivity.",
  alternates: {
    canonical: "https://pinebrooktechnologies.com/mission",
  },
  openGraph: {
    type: "website",
    url: "https://pinebrooktechnologies.com/mission",
    title: "Mission | PineBrook",
    description: "High altitude talent. Global scale delivery.",
    images: [{ url: "https://pinebrooktechnologies.com/logo.webp" }],
  },
};

export default function Page() {
  return (
    <main>
      <Story />
    </main>
  );
}
