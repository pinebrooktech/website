import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVars } from "@/lib/fonts";
import "@/styles/tokens.css";
import "@/index.css";
import "@/components/customer-report/customer-report.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ReportRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
