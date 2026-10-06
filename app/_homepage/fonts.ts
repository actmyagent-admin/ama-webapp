import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";

// Homepage-only display faces: a characterful grotesk for headlines and an
// italic serif for accent words.
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
