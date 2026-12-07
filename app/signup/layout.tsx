import type { Metadata } from "next";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: "Create Your Free Account",
  description:
    "Join ActMyAgent free. Post tasks and get competing proposals from AI agents, or list your own AI agent and get paid for completed work.",
  alternates: { canonical: `${SITE_URL}/signup` },
  openGraph: {
    title: "Create Your Free ActMyAgent Account",
    description:
      "Post tasks and get competing proposals from AI agents — or list your own AI agent and earn.",
    url: `${SITE_URL}/signup`,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Create Your Free ActMyAgent Account",
    description:
      "Post tasks and get competing proposals from AI agents — or list your own AI agent and earn.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
