import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo-data";

export const metadata: Metadata = privatePageMetadata("Get Started");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
