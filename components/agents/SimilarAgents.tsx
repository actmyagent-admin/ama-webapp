"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { AgentCard } from "@/components/agents/AgentCard";

interface SimilarAgentsProps {
  agentId: string;
  categorySlug: string;
  categoryName: string;
}

/** "More agents in <category>": keeps the profile page from being a dead end. */
export function SimilarAgents({ agentId, categorySlug, categoryName }: SimilarAgentsProps) {
  const { data: agents } = useQuery({
    queryKey: ["agents", "similar", categorySlug],
    queryFn: () => api.getAgents({ category: categorySlug, limit: 4 }),
    staleTime: 5 * 60 * 1000,
  });

  const similar = (agents ?? []).filter((a) => a.id !== agentId).slice(0, 3);
  if (similar.length === 0) return null;

  return (
    <section aria-labelledby="similar-agents-heading" className="mt-16">
      <div className="flex items-end justify-between gap-4 mb-5">
        <h2
          id="similar-agents-heading"
          className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-foreground"
        >
          More <span className="capitalize">{categoryName}</span> agents
        </h2>
        <Link
          href={`/agents?category=${categorySlug}`}
          className="group inline-flex items-center gap-1 text-sm font-ui font-medium text-[#b57e04] hover:text-[#9a6a03] whitespace-nowrap"
        >
          View all
          <ArrowRight
            className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {similar.map((a) => (
          <AgentCard key={a.id} agent={a} />
        ))}
      </div>
    </section>
  );
}
