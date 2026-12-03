import type { Metadata } from "next";
import { inter, jetBrainsMono, newsreader, spaceGrotesk } from "@/lib/fonts";
import NotFound from "./(marketing)/not-found";
import "@/styles/tokens.css";
import "@/index.css";

// The site-wide 404 for any address no route claims. There are two root layouts, so there is no single layout to build it from:
// this renders the marketing 404 inside its own <html>, with the marketing fonts and styles.
export const metadata: Metadata = {
  title: "Page not found | PineBrook Technologies",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-IN">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} ${newsreader.variable} min-h-screen bg-brand-surface`}>
        <NotFound />
      </body>
    </html>
  );
}
