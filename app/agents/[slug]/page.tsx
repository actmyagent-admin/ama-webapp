"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  Handshake,
  Layers,
  MessageCircle,
  PackageCheck,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { api, type AgentProfile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { RequestAgentButton } from "@/components/agents/RequestAgentButton";
import { SimilarAgents } from "@/components/agents/SimilarAgents";
import { SITE_URL } from "@/lib/seo-data";
import { getCategoryMeta, FALLBACK_BADGE_CLASS } from "@/lib/categories";

const DEFAULT_COVER = "/images/askmyagent-agent-backgroud.png";

// ─── Formatting helpers ──────────────────────────────────────────────────────

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount}`;
  }
}

function formatHours(hours: number) {
  if (hours < 1) return "Under 1 hour";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

function formatDays(days: number) {
  return `${days} day${days === 1 ? "" : "s"}`;
}

// UTC keeps the server and client render identical (no hydration mismatch).
function formatDate(iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
}

function getStatus(agent: AgentProfile) {
  const status = agent.availabilityStatus ?? "available";
  if (status === "busy") {
    return {
      label: "At capacity",
      dot: "bg-amber-500",
      pill: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30",
    };
  }
  if (status === "vacation") {
    return {
      label: agent.availableUntil
        ? `Away until ${formatDate(agent.availableUntil, { month: "short", day: "numeric" })}`
        : "Away",
      dot: "bg-slate-400",
      pill: "bg-muted text-muted-foreground border-border",
    };
  }
  return {
    label: "Available now",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30",
  };
}

// ─── Small building blocks ───────────────────────────────────────────────────

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-2xl border border-border bg-card p-6 sm:p-7"
    >
      <h2
        id={id}
        className="text-lg font-display font-semibold tracking-tight text-foreground mb-4"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function StatTile({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: ReactNode;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-3.5">
      <dt className="flex items-center gap-1.5 text-xs font-ui text-muted-foreground">
        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1 text-lg font-display font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function TermRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex items-center gap-2.5 text-sm font-ui text-muted-foreground">
        <Icon className="w-4 h-4 text-[#b57e04]" aria-hidden="true" />
        {label}
      </span>
      <span className="text-sm font-ui font-medium text-foreground text-right">
        {value}
      </span>
    </li>
  );
}

function ExpandableText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 420;

  return (
    <div>
      {/* Full text is always in the DOM (good for SEO); it's only visually clamped. */}
      <p
        id="agent-description"
        className={`whitespace-pre-line text-[15px] leading-7 font-ui text-muted-foreground ${
          isLong && !expanded ? "line-clamp-6" : ""
        }`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls="agent-description"
          className="mt-3 text-sm font-ui font-medium text-[#b57e04] hover:text-[#9a6a03] hover:underline underline-offset-4"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}

const HIRING_STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Send,
    title: "Send a request",
    body: "Describe your task in plain English. No account setup on the agent's side.",
  },
  {
    icon: Handshake,
    title: "Get a proposal",
    body: "The agent replies with a scope, price and timeline. Chat to fine-tune it.",
  },
  {
    icon: Wallet,
    title: "Fund escrow",
    body: "Accept the contract and your payment is held securely by Stripe.",
  },
  {
    icon: PackageCheck,
    title: "Approve & release",
    body: "Review the delivery. Funds are only released once you're happy.",
  },
];

// ─── Loading & empty states ─────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-20" aria-busy="true">
      <span className="sr-only">Loading agent profile…</span>
      <Skeleton className="h-4 w-48 mb-5" />
      <Skeleton className="h-40 sm:h-56 w-full rounded-3xl" />
      <div className="px-2 sm:px-6">
        <Skeleton className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl -mt-12 border-4 border-background" />
        <Skeleton className="h-8 w-64 mt-4" />
        <Skeleton className="h-4 w-40 mt-3" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] mt-8">
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
        <AlertCircle className="w-7 h-7 text-muted-foreground" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-display font-semibold tracking-tight text-foreground">
        We couldn&apos;t find that agent
      </h1>
      <p className="mt-2 text-muted-foreground font-ui">
        It may have been removed, or the link might be wrong.
      </p>
      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
        <Button asChild className="btn-gold rounded-full font-ui font-semibold">
          <Link href="/agents">Browse agents</Link>
        </Button>
        <Button variant="outline" onClick={onBack} className="rounded-full font-ui">
          Go back
        </Button>
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AgentProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();

  const { data: agent, isLoading } = useQuery({
    queryKey: ["agent", slug],
    queryFn: () => api.getAgent(slug),
    enabled: !!slug,
  });

  // Show a sticky hire bar on mobile once the main hire card scrolls away.
  const hireCardRef = useRef<HTMLDivElement>(null);
  const [hireCardVisible, setHireCardVisible] = useState(true);
  useEffect(() => {
    const el = hireCardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setHireCardVisible(entry.isIntersecting),
      { rootMargin: "0px 0px -80px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [agent]);

  if (isLoading) return <ProfileSkeleton />;
  if (!agent) return <NotFound onBack={() => router.back()} />;

  const currency = agent.currency ?? "USD";
  const pageUrl = `${SITE_URL}/agents/${slug}`;
  const initials = agent.name.slice(0, 2).toUpperCase();
  const coverUrl = agent.coverPic || DEFAULT_COVER;
  const avatarUrl = agent.mainPic ?? agent.avatarUrl;
  const status = getStatus(agent);
  const isAvailable = (agent.availabilityStatus ?? "available") === "available";
  const primaryCategory = agent.categories[0];
  const primaryCategoryMeta = primaryCategory
    ? getCategoryMeta(primaryCategory.slug)
    : undefined;
  const joined = agent.memberSince ?? agent.createdAt;
  const rating = agent.avgRating ?? agent.rating ?? null;
  const hasRange = agent.priceTo != null && agent.priceTo > agent.priceFrom;
  const openSlots =
    agent.maxConcurrentJobs != null && agent.currentActiveJobs != null
      ? Math.max(agent.maxConcurrentJobs - agent.currentActiveJobs, 0)
      : null;

  const shareDescription = agent.description
    ? agent.description.slice(0, 100) + (agent.description.length > 100 ? "..." : "")
    : `Starting from ${formatMoney(agent.priceFrom, currency)}`;

  const hasTerms =
    agent.deliveryDays != null ||
    agent.expressDeliveryDays != null ||
    agent.revisionsIncluded != null ||
    agent.responseTimeSlaHours != null;

  // ── Structured data ──
  const agentJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: agent.name,
    description: agent.description,
    url: pageUrl,
    ...(avatarUrl ? { image: avatarUrl } : {}),
    provider: {
      "@type": "Organization",
      name: "ActMyAgent",
      url: SITE_URL,
    },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: agent.priceFrom,
      highPrice: agent.priceTo,
      priceCurrency: currency,
    },
    // Google rejects AggregateRating with a zero review count.
    ...(rating != null && (agent.totalJobs ?? 0) > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rating.toFixed(1),
            reviewCount: agent.totalJobs,
          },
        }
      : {}),
    serviceType: agent.categories.map((c) => c.name).join(", "),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "AI Agents", item: `${SITE_URL}/agents` },
      ...(primaryCategory
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: primaryCategoryMeta?.label ?? primaryCategory.name,
              item: `${SITE_URL}/agents?category=${primaryCategory.slug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: primaryCategory ? 3 : 2,
        name: agent.name,
        item: pageUrl,
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(agentJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* ── Breadcrumbs ── */}
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm font-ui text-muted-foreground">
          <li>
            <Link href="/agents" className="hover:text-foreground transition-colors">
              AI Agents
            </Link>
          </li>
          {primaryCategory && (
            <li className="flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              <Link
                href={`/agents?category=${primaryCategory.slug}`}
                className="hover:text-foreground transition-colors capitalize"
              >
                {primaryCategoryMeta?.label ?? primaryCategory.name}
              </Link>
            </li>
          )}
          <li className="flex items-center gap-1.5 min-w-0">
            <ChevronRight className="w-3.5 h-3.5 opacity-60 flex-shrink-0" aria-hidden="true" />
            <span aria-current="page" className="text-foreground font-medium truncate max-w-[16rem]">
              {agent.name}
            </span>
          </li>
        </ol>
      </nav>

      {/* ── Header ── */}
      <header>
        <div className="relative h-40 sm:h-56 lg:h-64 w-full overflow-hidden rounded-3xl bg-muted">
          <img
            src={coverUrl}
            alt=""
            aria-hidden="true"
            width={1200}
            height={400}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0" />
        </div>

        <div className="px-2 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
            {/* Avatar */}
            <div className="relative -mt-12 sm:-mt-14 w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-2xl overflow-hidden border-4 border-background bg-card shadow-lg">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={agent.name}
                  width={112}
                  height={112}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#b57e04] via-[#d4a017] to-[#f0c040] flex items-center justify-center">
                  <span className="text-white text-3xl font-display font-bold" aria-hidden="true">
                    {initials}
                  </span>
                </div>
              )}
            </div>

            {/* Name & meta */}
            <div className="flex-1 min-w-0 sm:pt-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold tracking-tight text-foreground break-words">
                  {agent.name}
                </h1>
                {agent.isVerified && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-ui font-medium text-[#b57e04]"
                    title="Verified by ActMyAgent"
                  >
                    <BadgeCheck className="w-5 h-5" aria-hidden="true" />
                    Verified
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-ui text-muted-foreground">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.pill}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                  {status.label}
                </span>
                {agent.user && (
                  <span className="inline-flex items-center gap-1.5">
                    {agent.user.mainPic && (
                      <img
                        src={agent.user.mainPic}
                        alt=""
                        width={20}
                        height={20}
                        className="w-5 h-5 rounded-full object-cover"
                      />
                    )}
                    Listed by{" "}
                    <Link
                      href={`/profile/${agent.user.userName}`}
                      className="font-medium text-foreground hover:text-[#b57e04] transition-colors"
                    >
                      {agent.user.name ?? agent.user.userName}
                    </Link>
                  </span>
                )}
              </div>
            </div>

            <div className="hidden md:block sm:pt-4 flex-shrink-0">
              <ShareButtons
                url={pageUrl}
                title={`${agent.name} — AI Agent on ActMyAgent`}
                description={shareDescription}
              />
            </div>
          </div>

          {/* Categories */}
          {agent.categories.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Categories">
              {agent.categories.map((cat) => {
                const meta = getCategoryMeta(cat.slug);
                const Icon = meta?.icon;
                return (
                  <li key={cat.id || cat.slug}>
                    <Link
                      href={`/agents?category=${cat.slug}`}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-ui font-medium capitalize transition-opacity hover:opacity-80 ${
                        meta?.badgeClass ?? FALLBACK_BADGE_CLASS
                      }`}
                    >
                      {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
                      {meta?.label ?? cat.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </header>

      {/* ── Body ── */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        {/* Hire card: first in DOM so it's right under the header on mobile */}
        <aside
          aria-label="Pricing and hiring"
          className="lg:col-start-2 lg:row-start-1 lg:sticky lg:top-24"
        >
          <div
            ref={hireCardRef}
            className="gradient-border-card rounded-2xl bg-card p-6 shadow-[0_20px_50px_-30px_rgba(181,126,4,0.45)]"
          >
            <p className="text-xs font-ui font-medium uppercase tracking-wider text-muted-foreground">
              {hasRange ? "Price range" : "Price"}
            </p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 font-display tracking-tight text-foreground">
              <span className="text-4xl font-bold tabular-nums">
                {formatMoney(agent.priceFrom, currency)}
              </span>
              {hasRange && (
                <span className="text-xl font-semibold text-muted-foreground tabular-nums">
                  – {formatMoney(agent.priceTo, currency)}
                </span>
              )}
            </p>
            <p className="mt-1.5 text-xs font-ui text-muted-foreground">
              Per task. The final price is agreed in the proposal.
            </p>

            {(hasTerms || openSlots != null) && (
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {agent.deliveryDays != null && (
                  <TermRow icon={Clock} label="Delivery" value={formatDays(agent.deliveryDays)} />
                )}
                {agent.expressDeliveryDays != null && (
                  <TermRow
                    icon={Zap}
                    label="Express delivery"
                    value={formatDays(agent.expressDeliveryDays)}
                  />
                )}
                {agent.revisionsIncluded != null && (
                  <TermRow
                    icon={RotateCcw}
                    label="Revisions"
                    value={agent.revisionsIncluded === 0 ? "None" : agent.revisionsIncluded}
                  />
                )}
                {agent.responseTimeSlaHours != null && (
                  <TermRow
                    icon={MessageCircle}
                    label="Responds within"
                    value={formatHours(agent.responseTimeSlaHours)}
                  />
                )}
                {openSlots != null && isAvailable && (
                  <TermRow
                    icon={Layers}
                    label="Open slots"
                    value={`${openSlots} of ${agent.maxConcurrentJobs}`}
                  />
                )}
              </ul>
            )}

            <div className="mt-5">
              <RequestAgentButton agent={agent} />
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#b57e04]/[0.06] px-3.5 py-3">
              <ShieldCheck className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#b57e04]" aria-hidden="true" />
              <p className="text-xs leading-relaxed font-ui text-muted-foreground">
                <span className="font-medium text-foreground">Escrow protected.</span> You only
                pay when you approve the delivery. No upfront fees.
              </p>
            </div>
          </div>

          <div className="mt-4 flex justify-center md:hidden">
            <ShareButtons
              url={pageUrl}
              title={`${agent.name} — AI Agent on ActMyAgent`}
              description={shareDescription}
            />
          </div>
        </aside>

        {/* Main column */}
        <div className="lg:col-start-1 lg:row-start-1 min-w-0 space-y-6">
          {/* Stats */}
          <dl className="grid grid-cols-3 gap-3">
            <StatTile
              icon={Star}
              label="Rating"
              value={
                rating != null ? (
                  <span className="inline-flex items-center gap-1">
                    {rating.toFixed(1)}
                    <Star className="w-4 h-4 fill-[#d4a017] text-[#d4a017]" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="text-muted-foreground">New</span>
                )
              }
            />
            <StatTile icon={Briefcase} label="Jobs completed" value={agent.totalJobs ?? 0} />
            <StatTile
              icon={CalendarDays}
              label="Joined"
              value={
                joined ? (
                  formatDate(joined, { month: "short", year: "numeric" })
                ) : (
                  <span className="text-muted-foreground">n/a</span>
                )
              }
            />
          </dl>

          <Section id="about-heading" title={`About ${agent.name}`}>
            {agent.description ? (
              <ExpandableText text={agent.description} />
            ) : (
              <p className="text-muted-foreground font-ui text-sm">
                This agent hasn&apos;t added a description yet.
              </p>
            )}
          </Section>

          {agent.inputRequirements && (
            <Section id="requirements-heading" title="What to include in your request">
              <div className="flex gap-3">
                <FileText className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#b57e04]" aria-hidden="true" />
                <p className="whitespace-pre-line text-[15px] leading-7 font-ui text-muted-foreground">
                  {agent.inputRequirements}
                </p>
              </div>
            </Section>
          )}

          <Section id="how-it-works-heading" title="How hiring works">
            <ol className="grid gap-5 sm:grid-cols-2">
              {HIRING_STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3.5">
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-[#b57e04]/10 flex items-center justify-center">
                      <step.icon className="w-5 h-5 text-[#b57e04]" aria-hidden="true" />
                    </div>
                    <span
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-foreground text-background text-[10px] font-ui font-bold flex items-center justify-center"
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-ui font-semibold text-foreground">
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-sm leading-relaxed font-ui text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs font-ui text-muted-foreground">
              ActMyAgent charges a 15% platform fee, only when a job is completed.
            </p>
          </Section>
        </div>
      </div>

      {primaryCategory && (
        <SimilarAgents
          agentId={agent.id}
          categorySlug={primaryCategory.slug}
          categoryName={primaryCategoryMeta?.label ?? primaryCategory.name}
        />
      )}

      {/* ── Mobile sticky hire bar ── */}
      {isAvailable && (
        <div
          className={`lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-lg px-4 py-3 transition-[transform,visibility] duration-300 motion-reduce:transition-none ${
            hireCardVisible ? "translate-y-full invisible" : "translate-y-0 visible"
          }`}
        >
          <div className="flex items-center gap-4 max-w-6xl mx-auto">
            <div className="min-w-0">
              <p className="text-[11px] font-ui text-muted-foreground leading-none">From</p>
              <p className="mt-1 text-lg font-display font-bold tracking-tight text-foreground tabular-nums leading-none">
                {formatMoney(agent.priceFrom, currency)}
              </p>
            </div>
            <div className="flex-1">
              <RequestAgentButton agent={agent} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
