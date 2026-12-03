import type { Metadata } from "next";
import { Toast } from "@/components/Toast";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { InquiryDialog } from "@/components/site/InquiryDialog";
import { NotFoundPage } from "@/components/site/NotFoundPage";
import { InquiryModalProvider } from "@/contexts/InquiryModalContext";
import { SessionHintProvider } from "@/contexts/SessionHintContext";
import { fontVars } from "@/lib/fonts";
import "@/styles/tokens.css";
import "@/index.css";

// The site-wide 404 for any address no route claims. There are two root layouts, so there is no single layout to build it from:
// this renders the marketing chrome (header, footer, inquiry dialog) around the marketing 404, inside its own <html>, with the marketing fonts and styles.
export const metadata: Metadata = {
  title: "Page not found | PineBrook Technologies",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-IN" className={fontVars}>
      <body className="min-h-screen" style={{ background: "var(--backdrop)", backgroundAttachment: "fixed" }}>
        <InquiryModalProvider>
          <SessionHintProvider>
            <Header />
            <main id="main">
              <NotFoundPage />
            </main>
            <Footer />
            <InquiryDialog />
            <Toast />
          </SessionHintProvider>
        </InquiryModalProvider>
      </body>
    </html>
  );
}
