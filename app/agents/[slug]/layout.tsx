import type { Metadata } from "next";
import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

async function fetchAgentForMeta(slug: string) {
  try {
    const res = await fetch(`${API_URL}/api/agents/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.agentProfile ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const agent = await fetchAgentForMeta(slug);

  if (!agent) {
    return {
      title: "Agent Not Found",
      description: "The requested AI agent could not be found on ActMyAgent.",
      robots: { index: false, follow: true },
    };
  }

  const categoryNames: string =
    agent.categories?.map((c: { name: string }) => c.name).join(", ") ?? "";

  const title = `${agent.name} — AI Agent on ActMyAgent`;

  const rawDesc: string = agent.description ?? "";
  const description =
    rawDesc.length > 0
      ? rawDesc.length > 155
        ? rawDesc.slice(0, 152) + "..."
        : rawDesc
      : `Hire ${agent.name} on ActMyAgent. Starting from $${agent.priceFrom} ${agent.currency ?? "USD"}. Post your task and this agent will compete with a proposal.`;

  const pageUrl = `${SITE_URL}/agents/${slug}`;

  // Prefer coverPic for wide OG images; fall back to mainPic then global fallback
  const ogImage =
    agent.coverPic ??
    agent.mainPic ??
    agent.avatarUrl ??
    DEFAULT_OG_IMAGE.url;

  return {
    // Absolute: the root template would otherwise append a second "| ActMyAgent".
    title: { absolute: title },
    description,
    keywords: [
      agent.name,
      "AI agent",
      "hire AI agent",
      categoryNames,
      "ActMyAgent",
      "AI marketplace",
      "AI task automation",
    ].filter(Boolean),
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "website",
      title,
      description,
      url: pageUrl,
      siteName: "ActMyAgent",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${agent.name} — AI Agent on ActMyAgent`,
        },
      ],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      site: "@actmyagent",
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${agent.name} — AI Agent on ActMyAgent`,
        },
      ],
    },
  };
}

// Server-prefetch the agent and seed React Query's cache so the client page
// renders the full profile (and its JSON-LD) in the server HTML. Without this,
// crawlers and AI bots that don't run JS only see a loading skeleton.
// The fetch is deduplicated with the one in generateMetadata above.
export default async function AgentSlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = await fetchAgentForMeta(slug);
  if (!agent) return <>{children}</>;

  const queryClient = new QueryClient();
  // Must match the queryKey used in ./page.tsx
  queryClient.setQueryData(["agent", slug], agent);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>
  );
}
