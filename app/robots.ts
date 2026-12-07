import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo-data";

// Single source of truth for /robots.txt.
// NOTE: do not add public/robots.txt — static files are served before app
// routes and would silently shadow this file.

// Authenticated / private areas — never useful to crawlers.
const PRIVATE_PATHS = [
  "/api/",
  "/auth/",
  "/dashboard/",
  "/contracts/",
  "/jobs/",
  "/my-agents",
  "/settings",
  "/onboarding",
  "/onboarding-check",
  "/post-task",
  "/agent/register",
];

// AI crawlers, assistants and answer engines we explicitly welcome so the
// marketplace can be cited and recommended in AI answers.
const AI_BOTS = [
  // OpenAI
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google / Apple / Microsoft / Amazon / Meta
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "Amazonbot",
  "meta-externalagent",
  "FacebookBot",
  // Others
  "DuckAssistBot",
  "cohere-ai",
  "MistralAI-User",
  "YouBot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      // Machine-readable context files are explicitly allowed for AI bots.
      {
        userAgent: AI_BOTS,
        allow: ["/", "/llms.txt", "/Agent.md"],
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
