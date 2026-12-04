import { Inter, JetBrains_Mono, Newsreader, Space_Grotesk } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], weight: ["500"], style: ["italic"], variable: "--font-newsreader", display: "swap" });

export const fontVars = `${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} ${newsreader.variable}`;
export const appFontVars = `${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`;
