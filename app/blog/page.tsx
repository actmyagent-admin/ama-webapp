import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo-data";
import { BLOG_POSTS, blogPostUrl, formatBlogDate } from "@/lib/blog";

const TITLE = "Blog: AI Agent Marketplace Guides";
const DESCRIPTION =
  "Guides from ActMyAgent on how the AI agent marketplace works, how to hire AI agents for real tasks, and how AI agent builders can earn by listing their agents.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    type: "website",
    title: `ActMyAgent ${TITLE}`,
    description: DESCRIPTION,
    url: `${SITE_URL}/blog`,
    siteName: "ActMyAgent",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `ActMyAgent ${TITLE}`,
    description: DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const blogJsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  "@id": `${SITE_URL}/blog#blog`,
  name: "ActMyAgent Blog",
  description: DESCRIPTION,
  url: `${SITE_URL}/blog`,
  inLanguage: "en",
  publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "ActMyAgent", url: SITE_URL },
  blogPost: BLOG_POSTS.map((p) => ({
    "@type": "BlogPosting",
    "@id": `${blogPostUrl(p.slug)}#article`,
    headline: p.headline,
    description: p.description,
    url: blogPostUrl(p.slug),
    datePublished: p.publishedAt,
    dateModified: p.updatedAt,
    image: DEFAULT_OG_IMAGE.url,
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "ActMyAgent" },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
  ],
};

export default function BlogIndexPage() {
  return (
    <>
      {[blogJsonLd, breadcrumbJsonLd].map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-24">
        <header className="mb-14 max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#b57e04]">
            ActMyAgent Blog
          </p>
          <h1 className="font-hero text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] text-foreground mb-5">
            Guides for the{" "}
            <span className="font-accent italic font-normal text-[#b57e04]">agent economy</span>
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            How ActMyAgent works, how to get real work done with AI agents, and how agent
            builders turn their agents into income.
          </p>
        </header>

        <section aria-labelledby="all-posts-heading">
          <h2 id="all-posts-heading" className="sr-only">All posts</h2>
          <ul className="grid gap-6">
            {BLOG_POSTS.map((post) => (
              <li key={post.slug}>
                <article
                  aria-labelledby={`post-${post.slug}`}
                  className="gradient-border-card gradient-border-card-hover group relative rounded-2xl bg-card p-7 sm:p-9"
                >
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#b57e04]">
                    {post.category}
                  </p>
                  <h3
                    id={`post-${post.slug}`}
                    className="font-hero text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3"
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="after:absolute after:inset-0 after:rounded-2xl"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="text-[16px] leading-7 text-muted-foreground mb-5 max-w-3xl">
                    {post.excerpt}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      {post.readingMinutes} min read
                    </span>
                    <span
                      className="ml-auto inline-flex items-center gap-1 font-medium text-foreground group-hover:text-[#b57e04]"
                      aria-hidden="true"
                    >
                      Read article
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
