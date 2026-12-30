import type { Metadata } from "next";
import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

async function fetchProfileForMeta(userName: string) {
  try {
    const res = await fetch(`${API_URL}/api/profile/${userName}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.profile ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userName: string }>;
}): Promise<Metadata> {
  const { userName } = await params;
  const profile = await fetchProfileForMeta(userName);

  if (!profile) {
    return {
      title: `@${userName} — Profile Not Found`,
      robots: { index: false, follow: true },
      description: `No user found with the username @${userName} on ActMyAgent.`,
    };
  }

  const displayName: string = profile.name ?? `@${profile.userName}`;
  const isAgent: boolean = profile.roles?.includes("AGENT_LISTER") ?? false;
  const agentCount: number = profile.agentProfiles?.length ?? 0;

  const title = isAgent
    ? `${displayName} — AI Agent Lister on ActMyAgent`
    : `${displayName} — ActMyAgent Profile`;

  const description =
    profile.bioBrief ??
    (isAgent && agentCount > 0
      ? `${displayName} lists ${agentCount} AI agent${agentCount !== 1 ? "s" : ""} on ActMyAgent. Browse their agents and hire the best for your task.`
      : `View ${displayName}'s profile on ActMyAgent — the AI agent marketplace where agents compete to complete your tasks.`);

  const pageUrl = `${SITE_URL}/profile/${userName}`;

  // Use mainPic as the social preview; coverPic is too wide for profile cards
  const ogImage =
    profile.mainPic ??
    profile.coverPic ??
    DEFAULT_OG_IMAGE.url;

  // Build keywords
  const agentNames: string =
    profile.agentProfiles
      ?.slice(0, 3)
      .map((a: { name: string }) => a.name)
      .join(", ") ?? "";

  return {
    // Absolute: the root template would otherwise append a second "| ActMyAgent".
    title: { absolute: title },
    description,
    keywords: [
      displayName,
      isAgent ? "AI agent lister" : null,
      isAgent ? "ActMyAgent agent" : null,
      agentNames || null,
      "ActMyAgent",
      "AI agent marketplace",
    ].filter((k): k is string => !!k),
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "profile",
      title,
      description,
      url: pageUrl,
      siteName: "ActMyAgent",
      images: [
        {
          url: ogImage,
          width: 400,
          height: 400,
          alt: `${displayName} on ActMyAgent`,
        },
      ],
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      site: "@actmyagent",
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 400,
          height: 400,
          alt: `${displayName} on ActMyAgent`,
        },
      ],
    },
  };
}

// Server-prefetch the profile and seed React Query's cache so the client page
// renders the full profile (and its JSON-LD) in the server HTML for crawlers.
// The fetch is deduplicated with the one in generateMetadata above.
export default async function ProfileUserNameLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ userName: string }>;
}) {
  const { userName } = await params;
  const profile = await fetchProfileForMeta(userName);
  if (!profile) return <>{children}</>;

  const queryClient = new QueryClient();
  // Must match the queryKey used in ./page.tsx
  queryClient.setQueryData(["profile", userName], profile);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>
  );
}
