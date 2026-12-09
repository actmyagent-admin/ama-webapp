import type { ReactNode } from "react";
import { bricolage, instrumentSerif } from "@/app/_homepage/fonts";

// Reuses the homepage display fonts (font-hero / font-accent) for article headings.
export default function BlogLayout({ children }: { children: ReactNode }) {
  return <div className={`${bricolage.variable} ${instrumentSerif.variable}`}>{children}</div>;
}
