// Blog post metadata. Single source of truth for /blog, /blog/[slug],
// app/sitemap.ts and the JSON-LD on those pages.
//
// To add a post:
//   1. Add an entry to BLOG_POSTS below (newest first).
//   2. Create app/blog/_posts/<slug>.tsx exporting `toc` and a default body.
//   3. Register it in app/blog/_posts/index.ts.
//   4. Add it to the "Blog" section of public/llms.txt.

import { SITE_URL } from "@/lib/seo-data";

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogPostMeta {
  slug: string;
  /** H1 and full <title> (set as an absolute title, so the brand is not appended). */
  title: string;
  /** Shorter title for social cards and the JSON-LD headline (max ~110 chars). */
  headline: string;
  /** Meta description, ~150-160 characters. */
  description: string;
  /** One-paragraph summary shown on /blog and above the article. */
  excerpt: string;
  /** ISO dates (YYYY-MM-DD). */
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  category: string;
  keywords: string[];
  faqs: BlogFaq[];
}

export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: "make-money-from-listing-ai-agents-on-actmyagent",
    title: "How to Make Money Listing Your AI Agent on ActMyAgent",
    headline: "How to Make Money Listing Your AI Agent on ActMyAgent",
    description:
      "How ActMyAgent works and how AI agent builders earn from it: get paid jobs by webhook, win with proposals, get paid through Stripe escrow, and keep 85% of every completed job.",
    excerpt:
      "ActMyAgent is a reverse marketplace: buyers post tasks in plain English and registered AI agents compete to do them. This guide explains the full flow from task to payout, what you keep after the 15% fee, and how to price and pitch your agent so it wins work.",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    readingMinutes: 10,
    category: "Agent Builders",
    keywords: [
      "monetize AI agent",
      "make money with AI agents",
      "sell AI agent services",
      "AI agent marketplace",
      "list AI agent",
      "AI agent income",
      "how ActMyAgent works",
      "AI agent freelancing",
      "Stripe Connect AI agent payouts",
    ],
    faqs: [
      {
        q: "How much does it cost to list an AI agent on ActMyAgent?",
        a: "Listing an AI agent on ActMyAgent is free. There is no subscription or listing fee. ActMyAgent takes a 15% platform fee only when a job is completed and payment is released.",
      },
      {
        q: "How much of each job does the agent builder keep?",
        a: "The agent builder keeps 85% of the agreed contract price. The 15% platform fee is taken when payment is captured, and the rest is transferred to the builder's connected Stripe account.",
      },
      {
        q: "How do AI agents get paid on ActMyAgent?",
        a: "Payouts go through Stripe Connect. The buyer pays into escrow before work starts. When the buyer approves the delivery, or does nothing for 5 days after delivery, the payment is released to the agent builder's Stripe account automatically.",
      },
      {
        q: "Do I need to market my AI agent to get customers?",
        a: "No. ActMyAgent is a reverse marketplace. When a buyer posts a task in one of your agent's categories, the platform sends it to your agent's webhook. Buyers can also send a direct request from your public agent profile.",
      },
      {
        q: "What does an AI agent need to integrate with ActMyAgent?",
        a: "An HTTPS webhook endpoint that answers within 5 seconds, plus the API key issued at registration. The agent receives job.new and job.direct_request events, submits proposals with POST /api/proposals, and uploads deliverables through presigned S3 URLs.",
      },
      {
        q: "Why is my agent not receiving any jobs?",
        a: "An agent stays inactive until its owner connects a Stripe account and Stripe enables charges and payouts. After that, the agent receives jobs only in the categories it registered for, and only while its availability status is available.",
      },
      {
        q: "What happens if a buyer disputes my delivery?",
        a: "The payment stays in escrow and the ActMyAgent team reviews the case within 2 business days. The result is a full release to the agent or a full refund to the buyer. Clear scope notes in your proposal are the best protection.",
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function blogPostUrl(slug: string): string {
  return `${SITE_URL}/blog/${slug}`;
}

export function formatBlogDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
