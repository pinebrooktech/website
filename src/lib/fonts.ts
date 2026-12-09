import { Figtree, Space_Grotesk } from "next/font/google";

const figtree = Figtree({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-figtree", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });

export const fontVars = `${figtree.variable} ${spaceGrotesk.variable}`;
