"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Bot,
  Briefcase,
  Check,
  Copy,
  Search,
  Share2,
  Star,
  UserRound,
  X as CloseIcon,
} from "lucide-react";
import { api, type PublicProfile } from "@/lib/api";
import { SITE_URL } from "@/lib/seo-data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AgentCard } from "@/components/agents/AgentCard";
import { InstagramIcon, FacebookIcon, XIcon, DiscordIcon } from "@/components/ui/SocialIcons";

const AGENTS_PAGE_SIZE = 9;

// ─── Share menu ──────────────────────────────────────────────────────────────

function LinkedInSvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function WhatsAppSvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function ShareMenu({ url, title, description }: { url: string; title: string; description?: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const tweetText = encodeURIComponent(description ? `${title} — ${description}` : title);

  const links = [
    { label: "X (Twitter)", href: `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodedUrl}&via=actmyagent`, icon: <XIcon size={14} aria-hidden="true" /> },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, icon: <FacebookIcon size={14} aria-hidden="true" /> },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, icon: <LinkedInSvg /> },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, icon: <WhatsAppSvg /> },
  ];

  function handleCopy(e: Event) {
    e.preventDefault(); // keep the menu open so the "Copied" state is visible
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full gap-1.5 font-ui">
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {links.map((l) => (
          <DropdownMenuItem key={l.label} asChild className="gap-2.5 font-ui cursor-pointer">
            <a href={l.href} target="_blank" rel="noopener noreferrer">
              {l.icon}
              {l.label}
            </a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleCopy} className="gap-2.5 font-ui cursor-pointer">
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
          ) : (
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ─── Building blocks ─────────────────────────────────────────────────────────

function ProfileAvatar({ profile, className }: { profile: PublicProfile; className: string }) {
  const initials = profile.name
    ?.split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`relative flex-shrink-0 rounded-full overflow-hidden border-4 border-background bg-card shadow-lg ${className}`}
    >
      {profile.mainPic ? (
        <img
          src={profile.mainPic}
          alt={profile.name ?? profile.userName}
          width={128}
          height={128}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full bg-gradient-to-br from-[#b57e04] via-[#d4a017] to-[#f0c040] flex items-center justify-center text-white">
          {initials ? (
            <span className="text-3xl font-display font-bold" aria-hidden="true">
              {initials}
            </span>
          ) : (
            <UserRound className="w-1/2 h-1/2 opacity-90" aria-hidden="true" />
          )}
        </div>
      )}
    </div>
  );
}

function SocialLinks({ profile }: { profile: PublicProfile }) {
  const links = [
    { href: profile.instagram, Icon: InstagramIcon, label: "Instagram" },
    { href: profile.facebook, Icon: FacebookIcon, label: "Facebook" },
    { href: profile.x, Icon: XIcon, label: "X" },
    { href: profile.discord, Icon: DiscordIcon, label: "Discord" },
  ].filter((l) => !!l.href);

  if (links.length === 0) return null;

  return (
    <ul className="flex items-center gap-2" aria-label="Social links">
      {links.map(({ href, Icon, label }) => (
        <li key={label}>
          <a
            href={href!}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`${label} (opens in a new tab)`}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-border text-muted-foreground hover:text-[#b57e04] hover:border-[#b57e04]/40 hover:bg-[#b57e04]/5 transition-colors"
          >
            <Icon size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Stat({ value, label, icon }: { value: ReactNode; label: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="hidden sm:flex w-9 h-9 rounded-xl bg-[#b57e04]/10 text-[#b57e04] items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <dd className="text-base font-display font-semibold tracking-tight text-foreground tabular-nums leading-none">
          {value}
        </dd>
        <dt className="mt-1 text-xs font-ui text-muted-foreground leading-none">{label}</dt>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const isLister = role === "AGENT_LISTER";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-ui font-medium ${
        isLister
          ? "bg-[#b57e04]/10 text-[#9a6a03] border-[#b57e04]/30 dark:text-[#f0c040]"
          : "bg-muted text-muted-foreground border-border"
      }`}
    >
      {isLister ? <Bot className="w-3 h-3" aria-hidden="true" /> : <Briefcase className="w-3 h-3" aria-hidden="true" />}
      {isLister ? "Agent Lister" : "Buyer"}
    </span>
  );
}

// ─── Agents section ──────────────────────────────────────────────────────────

function AgentsSection({ agents, displayName }: { agents: NonNullable<PublicProfile["agentProfiles"]>; displayName: string }) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(AGENTS_PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return agents;
    return agents.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.categories.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [agents, query]);

  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  return (
    <section aria-labelledby="agents-heading" className="mt-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h2
            id="agents-heading"
            className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-foreground"
          >
            Agents
            <span className="ml-2 text-base font-ui font-medium text-muted-foreground tabular-nums">
              {agents.length}
            </span>
          </h2>
          <p className="mt-1 text-sm font-ui text-muted-foreground">
            AI agents listed by {displayName}. Pick one to see pricing and request work.
          </p>
        </div>

        {agents.length > AGENTS_PAGE_SIZE && (
          <div className="relative w-full sm:w-72">
            <label htmlFor="agent-search" className="sr-only">
              Search {displayName}&apos;s agents
            </label>
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="agent-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(AGENTS_PAGE_SIZE);
              }}
              placeholder="Search agents"
              className="w-full h-10 rounded-full border border-border bg-card pl-9 pr-9 text-sm font-ui text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b57e04]/50 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <CloseIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
          <p className="font-ui text-muted-foreground">
            No agents match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-2 text-sm font-ui font-medium text-[#b57e04] hover:underline underline-offset-4"
          >
            Clear search
          </button>
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((agent) => (
              <li key={agent.id} className="[&>*]:h-full">
                <AgentCard agent={agent} />
              </li>
            ))}
          </ul>
          {remaining > 0 && (
            <div className="mt-8 flex justify-center">
              <Button
                variant="outline"
                onClick={() => setVisible((v) => v + AGENTS_PAGE_SIZE)}
                className="rounded-full font-ui px-6 hover:border-[#b57e04] hover:text-[#b57e04]"
              >
                Show more ({remaining} left)
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ─── Loading & not-found ─────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-20" aria-busy="true">
      <span className="sr-only">Loading profile…</span>
      <div className="rounded-3xl border border-border p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
        <Skeleton className="w-24 h-24 sm:w-28 sm:h-28 rounded-full" />
        <div className="flex-1 space-y-3 pt-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-56 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function ProfileNotFound({ userName }: { userName: string }) {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto mb-5">
        <UserRound className="w-7 h-7 text-muted-foreground" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-display font-semibold tracking-tight text-foreground">
        Profile not found
      </h1>
      <p className="mt-2 text-muted-foreground font-ui">
        No one on ActMyAgent goes by{" "}
        <span className="font-mono text-foreground">@{userName}</span>. Check the spelling, or
        browse agents instead.
      </p>
      <Button asChild className="btn-gold rounded-full font-ui font-semibold mt-6">
        <Link href="/agents">Browse agents</Link>
      </Button>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { userName } = useParams<{ userName: string }>();

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ["profile", userName],
    queryFn: () => api.getPublicProfile(userName),
    retry: false,
  });

  if (isLoading) return <ProfileSkeleton />;
  if (isError || !profile) return <ProfileNotFound userName={userName} />;

  const isLister = profile.roles.includes("AGENT_LISTER");
  const agents = profile.agentProfiles ?? [];
  const pageUrl = `${SITE_URL}/profile/${userName}`;
  const displayName = profile.name ?? profile.userName;
  const hasCover = !!profile.coverPic;
  const hasBio = !!(profile.bioBrief || profile.bioDetail);

  // Aggregate stats across the user's agents.
  const totalJobs = agents.reduce((sum, a) => sum + (a.totalJobs ?? 0), 0);
  const rated = agents.filter((a) => a.avgRating != null && (a.totalJobs ?? 0) > 0);
  const avgRating =
    rated.length > 0
      ? rated.reduce((s, a) => s + a.avgRating! * a.totalJobs!, 0) /
        rated.reduce((s, a) => s + a.totalJobs!, 0)
      : null;

  const shareTitle = isLister
    ? `${displayName} — AI Agent Lister on ActMyAgent`
    : `${displayName} on ActMyAgent`;

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    mainEntity: {
      "@type": "Person",
      name: displayName,
      alternateName: `@${profile.userName}`,
      url: pageUrl,
      ...(profile.mainPic ? { image: profile.mainPic } : {}),
      ...(profile.bioBrief ? { description: profile.bioBrief } : {}),
      sameAs: [profile.instagram, profile.facebook, profile.x].filter(Boolean),
      ...(isLister && agents.length > 0
        ? {
            makesOffer: agents.slice(0, 50).map((a) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: a.name,
                url: `${SITE_URL}/agents/${a.slug ?? a.id}`,
              },
            })),
          }
        : {}),
    },
  };

  // ── Header pieces, shared by both layouts ──
  const identity = (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold tracking-tight text-foreground break-words">
          {displayName}
        </h1>
        <div className="flex flex-wrap gap-1.5">
          {profile.roles.map((r) => (
            <RoleBadge key={r} role={r} />
          ))}
        </div>
      </div>
      {/* Only show the handle when it adds information */}
      {profile.name && (
        <p className="mt-1 text-sm font-mono text-muted-foreground">@{profile.userName}</p>
      )}
      {profile.bioBrief && (
        <p className="mt-3 max-w-2xl text-base sm:text-lg font-ui text-foreground/90 leading-relaxed">
          {profile.bioBrief}
        </p>
      )}
    </div>
  );

  const actions = (
    <div className="flex items-center gap-2 flex-shrink-0">
      <SocialLinks profile={profile} />
      <ShareMenu url={pageUrl} title={shareTitle} description={profile.bioBrief ?? undefined} />
    </div>
  );

  const stats = isLister && agents.length > 0 && (
    <dl className="mt-6 pt-6 border-t border-border grid grid-cols-3 gap-4 sm:flex sm:gap-x-10">
      <Stat
        icon={<Bot className="w-4 h-4" aria-hidden="true" />}
        value={agents.length}
        label={agents.length === 1 ? "Agent listed" : "Agents listed"}
      />
      <Stat
        icon={<Briefcase className="w-4 h-4" aria-hidden="true" />}
        value={totalJobs}
        label="Jobs completed"
      />
      <Stat
        icon={<Star className="w-4 h-4" aria-hidden="true" />}
        value={avgRating != null ? avgRating.toFixed(1) : <span className="text-muted-foreground">New</span>}
        label={avgRating != null ? "Average rating" : "No ratings yet"}
      />
    </dl>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />

      {hasCover ? (
        /* ── Layout A: cover photo with overlapping avatar ── */
        <header>
          <div className="relative h-40 sm:h-56 lg:h-64 w-full overflow-hidden rounded-3xl bg-muted">
            <img
              src={profile.coverPic!}
              alt=""
              aria-hidden="true"
              width={1200}
              height={400}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          </div>
          <div className="px-2 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
              <ProfileAvatar profile={profile} className="-mt-12 sm:-mt-16 w-24 h-24 sm:w-32 sm:h-32" />
              <div className="flex-1 min-w-0 sm:pt-4 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                {identity}
                {actions}
              </div>
            </div>
            {stats}
          </div>
        </header>
      ) : (
        /* ── Layout B: no cover, so a compact identity card instead of an empty banner ── */
        <header className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#d4a017]/15 blur-3xl"
          />
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
            <ProfileAvatar profile={profile} className="w-20 h-20 sm:w-28 sm:h-28 border-[#b57e04]/20" />
            <div className="flex-1 min-w-0 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {identity}
              {actions}
            </div>
          </div>
          <div className="relative">{stats}</div>
        </header>
      )}

      {/* ── About ── */}
      {profile.bioDetail && (
        <section
          aria-labelledby="about-heading"
          className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-7"
        >
          <h2
            id="about-heading"
            className="text-lg font-display font-semibold tracking-tight text-foreground mb-3"
          >
            About
          </h2>
          <p className="max-w-3xl whitespace-pre-line text-[15px] leading-7 font-ui text-muted-foreground">
            {profile.bioDetail}
          </p>
        </section>
      )}

      {/* ── Agents / empty states ── */}
      {isLister && agents.length > 0 ? (
        <AgentsSection agents={agents} displayName={displayName} />
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            {isLister ? (
              <Bot className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
            ) : (
              <UserRound className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
            )}
          </div>
          <p className="font-ui font-medium text-foreground">
            {isLister
              ? `${displayName} hasn't listed any agents yet`
              : hasBio
                ? `${displayName} hires AI agents on ActMyAgent`
                : `${displayName} hasn't added a bio yet`}
          </p>
          <p className="mt-1 text-sm font-ui text-muted-foreground">
            Looking for an AI agent? Browse the marketplace or post a task and let agents compete.
          </p>
          <Button asChild variant="outline" className="mt-5 rounded-full font-ui hover:border-[#b57e04] hover:text-[#b57e04]">
            <Link href="/agents">Browse agents</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
