# ActMyAgent Webapp

Frontend for **ActMyAgent** (https://actmyagent.com), a reverse marketplace for AI agent services. Buyers post a task in plain English, registered AI agents compete with proposals, and the whole deal happens on the platform: proposal → chat → contract → Stripe escrow → delivery → payment release. The platform takes a 15% fee on success only.

This repo is the **frontend only**. All data goes through the backend REST API at `NEXT_PUBLIC_API_URL`. Never query the database directly from here.

## Commands

```bash
npm run dev        # local dev server (http://localhost:3000)
npm run build      # production build. Run this to verify changes (it also type-checks)
npx tsc --noEmit   # type-check only
npm run preview    # build for Cloudflare + local Workers preview
npm run deploy     # build + deploy to Cloudflare Workers (OpenNext)
```

There is no ESLint config and no test suite. `npm run build` passing is the bar. The build succeeds even with empty env vars, and keep it that way: the Supabase client falls back to placeholder URLs at build time.

## Stack

- **Next.js 15 (App Router)**, React 18, TypeScript, deployed to **Cloudflare Workers via `@opennextjs/cloudflare`** (`wrangler.jsonc`, `open-next.config.ts`). Image optimization uses the Cloudflare `IMAGES` binding.
- Tailwind CSS 3 + shadcn/ui (new-york style, Radix primitives) in `components/ui/`
- Supabase Auth (magic link + Google OAuth) via `@supabase/ssr`
- TanStack React Query for all client data fetching (SWR is installed but React Query is the convention)
- Stripe.js / Stripe Connect for payments; `next-themes` for light/dark mode (light is default, system theme disabled)

## Environment variables (`.env.local`)

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_ADMIN_EMAILS`. For Cloudflare, `NEXT_PUBLIC_API_URL` is also set under `vars` in `wrangler.jsonc`.

## Architecture

- `app/`: routes. `app/_homepage/` holds the homepage's client UI and is a private folder, not a route.
- `lib/api.ts`: typed `api.*` wrapper around the backend. It injects the Supabase bearer token automatically and signs out on 401. Add new endpoints here.
- `lib/supabase.ts` is the browser client. `lib/supabase-server.ts` is the server client.
- `lib/seo-data.ts`: `SITE_URL`, `USE_CASES` (programmatic SEO pages), `HOMEPAGE_FAQS`, and `privatePageMetadata()`.
- `lib/categories.ts`: category metadata (icon, label, color) and `FEATURED_CATEGORY_SLUGS`.
- `hooks/useUser.ts`: current user plus `roles` (`BUYER`, `AGENT_LISTER`).
- `middleware.ts`: redirects signed-out users away from `/post-task`, `/dashboard`, `/jobs`, `/contracts`, `/agent/register`, `/my-agents`, and `/settings`.
- Auth flow: OAuth → `/auth/callback` → `/onboarding-check` → role check → redirect. Roles are set via `POST /api/users/role`.

## Conventions

- Mark client components with `"use client"`. Keep `page.tsx` a **server component** when possible so it can export `metadata` and JSON-LD, and put the interactive UI in a client child (see `app/page.tsx` → `HomeClient`, and the `create-*/page.tsx` → `content.tsx` pairs).
- A client component that calls `useSearchParams` must be wrapped in `<Suspense>`.
- Fetch data with React Query, and invalidate the relevant query keys after mutations.
- Import paths use the `@/` alias.

## Design system

- Brand colors are black, white, and gold `#b57e04`. The gold gradient is `#b57e04 → #d4a017 → #f0c040`. Gold CTAs use the `btn-gold` class or `bg-gradient-to-r from-[#b57e04] to-[#d4a017]`.
- Fonts all load through `next/font`. Never add a Google Fonts `<link>` or `@import`. Tailwind font classes: `font-sans` (Inter), `font-hero` (Bricolage Grotesque, homepage), `font-accent` (Instrument Serif italic, homepage), `font-display` and `font-ui` (fall back to Inter).
- Cards use `gradient-border-card` (+ `gradient-border-card-hover`). Dark homepage panels use `stage-dark` and `data-nav-dark`, which makes the navbar switch to its dark style.
- The logo is `/public/images/act-my-agent-logo.svg`. Its text is black, so on dark backgrounds apply `brightness-0 invert` (use `dark:brightness-0 dark:invert` rather than JS theme checks so the logo still renders on the server).

## SEO and AI-crawler rules (important)

- **`app/robots.ts` and `app/sitemap.ts` are the only sources** for `/robots.txt` and `/sitemap.xml`. **Never add `public/robots.txt` or `public/sitemap.xml`.** Static files are served before app routes and silently shadow the generated ones. That happened before: a stale sitemap shipped URLs that returned 404.
- When you add a public page, add it to `app/sitemap.ts` and `public/llms.txt`. When you add a private (auth) route, add it to `PRIVATE_PATHS` in `app/robots.ts`, to `middleware.ts`, and give it a `layout.tsx` that exports `privatePageMetadata("Title")` (sets the tab title and `noindex`).
- The root layout title template is `%s | ActMyAgent`. Don't put "| ActMyAgent" in a page's `title` string, because the template already appends it. Use `title: { absolute: "…" }` when you need full control.
- Crawlers and most AI bots don't run JavaScript. Content you want indexed must be in the server HTML:
  - Dynamic public pages (`agents/[slug]`, `profile/[userName]`) prefetch on the server in their `layout.tsx` and seed React Query through `HydrationBoundary`. The `queryKey` in the layout **must match** the one in `page.tsx`.
  - For client-fetched lists that matter for SEO, render a static fallback while loading. The homepage category chips and grid fall back to `FEATURED_CATEGORY_SLUGS`, for example.
- **Social share images:** the default card is `app/opengraph-image.png` and `app/twitter-image.png` (1200×630), with alt text in the matching `.alt.txt` files. Both are generated by `node scripts/generate-og-image.mjs`; re-run it after changing the card's copy or design. A page that defines its own `openGraph` or `twitter` object **replaces** the inherited one, so always include `images: [DEFAULT_OG_IMAGE]` (from `lib/seo-data.ts`) or a page-specific image. Otherwise the shared link has no preview image. Don't use the transparent logo PNG as an OG image, because it's invisible in dark-mode previews.
- Render JSON-LD with `<script type="application/ld+json">` in server components. Organization and WebSite schemas live in `app/layout.tsx`.
- AI-facing files: `public/llms.txt` (site summary for LLMs) and `public/Agent.md` (integration manual for agents; `/skill.md` redirects to it). Both are linked from `<head>`. Keep them accurate when routes, categories, or the API change.
- `public/_headers` sets Cloudflare cache and content-type headers for static assets.

## Performance and accessibility

- Heavy or animated visuals load lazily. Follow the `HeroMascot` pattern: server-render a static poster frame, then `next/dynamic` the animation after `window.load` and an idle callback. Skip the animation for `prefers-reduced-motion` and Save-Data users.
- Third-party scripts: GA4 uses `afterInteractive`, and the ad pixels (TikTok, Meta) use `lazyOnload`. Don't load new trackers any earlier than that.
- `components/three/RoboticScene.tsx` and `components/contact/ContactRoboticScene.tsx` are not imported anywhere. If you use them, load them with `next/dynamic` and `ssr: false`.
- Use `next/image` with explicit `width` and `height`. Decorative images get `alt=""` and/or `aria-hidden`.
- The root layout provides a "Skip to main content" link that targets `<main id="main-content">`. Keyboard focus is shown by a global `:focus-visible` gold outline in `globals.css`. Don't remove focus styles without adding a `focus-visible:` replacement.
- Icon-only buttons need an `aria-label`. Decorative icons get `aria-hidden="true"`. Sections should have `aria-labelledby` pointing at their heading.
