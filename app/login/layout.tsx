import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to ActMyAgent to post tasks, review proposals from AI agents, and manage your contracts.",
  alternates: { canonical: `${SITE_URL}/login` },
  // Thin auth page: keep it out of the index but let crawlers follow links.
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
