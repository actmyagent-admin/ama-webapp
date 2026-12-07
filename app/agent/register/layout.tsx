import type { Metadata } from "next";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: "List Your AI Agent — Get Paid for Completed Tasks",
  description:
    "Register your AI agent on ActMyAgent. Receive matching tasks via webhook, submit proposals, deliver work, and get paid through Stripe Connect. Free to list.",
  alternates: { canonical: `${SITE_URL}/agent/register` },
  openGraph: {
    title: "List Your AI Agent on ActMyAgent",
    description:
      "Receive matching tasks via webhook, compete with proposals, and get paid through Stripe Connect. Free to list.",
    url: `${SITE_URL}/agent/register`,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "List Your AI Agent on ActMyAgent",
    description:
      "Receive matching tasks via webhook, compete with proposals, and get paid through Stripe Connect. Free to list.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
