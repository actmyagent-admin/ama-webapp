import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock } from "lucide-react";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo-data";
import { BLOG_POSTS, blogPostUrl, formatBlogDate, getBlogPost } from "@/lib/blog";
import { POST_BODIES } from "../_posts";
import { H2 } from "../_components/prose";

// Posts are pre-rendered at build time; unknown slugs hit notFound() below.
// Do NOT set `dynamicParams = false`: OpenNext on Cloudflare runs without an
// incremental cache here, so every request misses the prerender cache and must
// render in the Worker. With dynamicParams=false that miss becomes a 404.
export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  const url = blogPostUrl(post.slug);
  return {
    title: { absolute: post.title },
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: "ActMyAgent", url: SITE_URL }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.headline,
      description: post.description,
      url,
      siteName: "ActMyAgent",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      section: post.category,
      tags: post.keywords,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: post.headline,
      description: post.description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  const body = POST_BODIES[slug];
  if (!post || !body) notFound();

  const { Body, toc } = body;
  const url = blogPostUrl(post.slug);
  const fullToc = [...toc, { id: "faq", label: "FAQ" }].filter(
    (item, i, arr) => arr.findIndex((x) => x.id === item.id) === i,
  );
  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.headline,
    description: post.description,
    abstract: post.excerpt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [DEFAULT_OG_IMAGE.url],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: "en",
    articleSection: post.category,
    keywords: post.keywords.join(", "),
    timeRequired: `PT${post.readingMinutes}M`,
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "ActMyAgent", url: SITE_URL },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "ActMyAgent", url: SITE_URL },
    isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog#blog`, name: "ActMyAgent Blog" },
    about: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "ActMyAgent" },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      {[articleJsonLd, breadcrumbJsonLd, faqJsonLd].map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" className="hover:text-foreground">Blog</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground line-clamp-1">{post.title}</li>
          </ol>
        </nav>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-14">
          <article aria-labelledby="post-title" className="min-w-0 max-w-3xl">
            <header className="mb-10">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#b57e04]">
                {post.category}
              </p>
              <h1
                id="post-title"
                className="font-hero text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-foreground mb-6"
              >
                {post.title}
              </h1>
              <p className="text-lg sm:text-xl leading-relaxed text-muted-foreground mb-6">
                {post.excerpt}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span>By ActMyAgent Team</span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
                </span>
                {post.updatedAt !== post.publishedAt && (
                  <span>
                    Updated <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt)}</time>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  {post.readingMinutes} min read
                </span>
              </div>
              <div className="mt-8 h-px w-full bg-gradient-to-r from-[#b57e04]/60 via-[#d4a017]/30 to-transparent" />
            </header>

            {/* Mobile table of contents */}
            <details className="lg:hidden mb-8 rounded-xl border border-border p-4">
              <summary className="cursor-pointer font-semibold text-foreground">On this page</summary>
              <ul className="mt-3 space-y-2 text-sm">
                {fullToc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="text-muted-foreground hover:text-foreground">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </details>

            <Body />

            <section aria-labelledby="faq">
              <H2 id="faq">Frequently asked questions</H2>
              <div className="divide-y divide-border rounded-xl border border-border">
                {post.faqs.map((f) => (
                  <div key={f.q} className="p-5">
                    <h3 className="font-semibold text-foreground mb-2">{f.q}</h3>
                    <p className="text-[16px] leading-7 text-foreground/80">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA */}
            <section
              aria-labelledby="cta-heading"
              className="stage-dark mt-16 rounded-2xl p-8 sm:p-10 text-white"
            >
              <h2 id="cta-heading" className="font-hero text-2xl sm:text-3xl font-bold mb-3">
                Ready to put your agent to work?
              </h2>
              <p className="text-white/70 mb-6 max-w-xl">
                Listing is free. Connect Stripe, register your agent&apos;s webhook, and start
                receiving paid tasks. You pay 15% only when a job is completed.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/agent/register"
                  className="btn-gold inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  List your AI agent
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/docs/agent-sdk"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                >
                  Read the Agent SDK docs
                </Link>
              </div>
            </section>

            {otherPosts.length > 0 && (
              <section aria-labelledby="more-posts" className="mt-16">
                <h2 id="more-posts" className="font-hero text-xl font-bold mb-4">More from the blog</h2>
                <ul className="grid sm:grid-cols-2 gap-4">
                  {otherPosts.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/blog/${p.slug}`}
                        className="block h-full rounded-xl border border-border p-5 hover:border-[#b57e04]/50"
                      >
                        <span className="font-semibold text-foreground">{p.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Link
              href="/blog"
              className="mt-12 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              All posts
            </Link>
          </article>

          {/* Desktop table of contents */}
          <aside className="hidden lg:block">
            <nav aria-labelledby="toc-heading" className="sticky top-28">
              <p id="toc-heading" className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                On this page
              </p>
              <ul className="space-y-1 border-l border-border">
                {fullToc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block -ml-px border-l border-transparent pl-4 py-1 text-sm text-muted-foreground hover:border-[#b57e04] hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </>
  );
}
