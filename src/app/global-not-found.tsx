import type { Metadata } from "next";
import { Toast } from "@/components/Toast";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { NotFoundPage } from "@/components/site/NotFoundPage";
import { SiteNoticeProvider } from "@/contexts/SiteNoticeContext";
import { SessionHintProvider } from "@/contexts/SessionHintContext";
import { fontVars } from "@/lib/fonts";
import "@/styles/tokens.css";
import "@/index.css";

export const metadata: Metadata = {
  title: "Page not found | PineBrook Technologies",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-IN" className={fontVars}>
      <body className="min-h-screen" style={{ background: "var(--backdrop)", backgroundAttachment: "fixed" }}>
        <SiteNoticeProvider>
          <SessionHintProvider>
            <Header />
            <main id="main">
              <NotFoundPage />
            </main>
            <Footer />
            <Toast />
          </SessionHintProvider>
        </SiteNoticeProvider>
      </body>
    </html>
  );
}
