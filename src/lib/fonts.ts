import { Inter, JetBrains_Mono, Newsreader, Space_Grotesk } from "next/font/google";

// The marketing site's fonts, shared by its root layout and the site-wide 404 (src/app/global-not-found.tsx).
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
export const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
export const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });
export const newsreader = Newsreader({ subsets: ["latin"], weight: ["500"], style: ["italic"], variable: "--font-newsreader", display: "swap" });
