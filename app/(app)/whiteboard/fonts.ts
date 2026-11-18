import { Caveat, Kalam } from "next/font/google";

/** Handwriting for the whiteboard: Kalam for notes and maths, Caveat for headings. */
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-hand", display: "swap" });
const handTitle = Caveat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-hand-title", display: "swap" });

export const boardFonts = `${hand.variable} ${handTitle.variable}`;
