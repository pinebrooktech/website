import { Inter, JetBrains_Mono, Newsreader, Space_Grotesk } from "next/font/google";

// One font setup for both root layouts and the site-wide 404 (src/app/global-not-found.tsx). The variable classes go on <html>, so
// --font-inter, --font-space-grotesk and so on resolve on <body> and on everything inside it, including portals and dialogs.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
export const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
export const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });
export const newsreader = Newsreader({ subsets: ["latin"], weight: ["500"], style: ["italic"], variable: "--font-newsreader", display: "swap" });

/** For <html> on the website: Inter, Space Grotesk, JetBrains Mono, and Newsreader (italic 500, the accent phrase). */
export const fontVars = `${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} ${newsreader.variable}`;
/** For <html> in the workspace: the same three families without Newsreader (the accent phrase is website-only, D5). */
export const appFontVars = `${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`;
