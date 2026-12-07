import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo-data";

export const metadata: Metadata = privatePageMetadata("My Agents");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
