import { Figtree, Familjen_Grotesk } from "next/font/google";

const figtree = Figtree({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-figtree", display: "swap" });
const familjenGrotesk = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen-grotesk", display: "swap" });

export const fontVars = `${figtree.variable} ${familjenGrotesk.variable}`;
