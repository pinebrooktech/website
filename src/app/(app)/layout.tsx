import type { Metadata } from "next";
import { appFontVars } from "@/lib/fonts";
import { BOOT_SCRIPT } from "@/lib/boot";
import "@/styles/tokens.css";
import "@/styles/app.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pinebrooktechnologies.com"),
  robots: { index: false, follow: false },
  title: { default: "PineBrook Accounts", template: "%s · PineBrook Accounts" },
  description: "One account for your PineBrook workspace.",
  icons: { icon: "/app-logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: BOOT_SCRIPT sets html[data-sidebar] before React hydrates.
    <html lang="en" className={appFontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
