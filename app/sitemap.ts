import { MetadataRoute } from "next";
import { SITE_URL, USE_CASES } from "@/lib/seo-data";
import { BLOG_POSTS } from "@/lib/blog";

// Single source of truth for /sitemap.xml.
// NOTE: do not add public/sitemap.xml — static files are served before app
// routes and would silently shadow this file.

// Regenerate hourly so newly listed agents get picked up.
export const revalidate = 3600;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

type AgentForSitemap = { slug?: string; updatedAt?: string; createdAt?: string };

// Public agent profiles. Best-effort: if the API is unreachable (e.g. at build
// time without env vars) the sitemap still renders the static routes.
async function fetchAgentRoutes(): Promise<MetadataRoute.Sitemap> {
  try {
    const res = await fetch(`${API_URL}/api/agents?limit=500`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { agentProfiles?: AgentForSitemap[] };
    return (data.agentProfiles ?? [])
      .filter((a): a is AgentForSitemap & { slug: string } => !!a.slug)
      .map((a) => ({
        url: `${SITE_URL}/agents/${a.slug}`,
        lastModified: new Date(a.updatedAt ?? a.createdAt ?? Date.now()),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
  } catch {
    return [];
  }
}

const INSTANT_SERVICE_PATHS = [
  "/create-custom-digital-art",
  "/create-motion-graphic-ad-for-brands-and-services",
  "/create-full-stack-web-app-microservices-architecture",
  "/create-events-wedding-service",
  "/create-perfect-travel-itinerary-and-planning",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/ai`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/agents`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/instant-service-request`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: `${SITE_URL}/docs/agent-sdk`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/signup`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Fixed-price, in-house AI agent services
  const instantServiceRoutes: MetadataRoute.Sitemap = INSTANT_SERVICE_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.82,
  }));

  // Programmatic SEO pages — one per use case
  const programmaticRoutes: MetadataRoute.Sitemap = USE_CASES.map((uc) => ({
    url: `${SITE_URL}/ai-agents-for/${uc.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const agentRoutes = await fetchAgentRoutes();

  return [...staticRoutes, ...instantServiceRoutes, ...programmaticRoutes, ...blogRoutes, ...agentRoutes];
}
