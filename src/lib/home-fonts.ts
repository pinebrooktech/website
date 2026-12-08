import { Figtree, Newsreader } from "next/font/google";

// The home page only: a warm serif for headings and a friendly humanist sans for text, in place of the
// site's geometric grotesque. Imported by the home page alone, so no other route loads these files.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader-text", display: "swap" });

export const homeFontVars = `${figtree.variable} ${newsreader.variable}`;
