# KavLabs `hunter-blog` — Site Audit & Feature Roadmap

**Date:** December 2026  
**Scope:** Performance, UX, UI, SEO, and new feature opportunities  
**Status:** Report and decisions documented; implementation not started

---

## Recorded decisions

The open questions at the end of this report have been answered:

1. **Primary goal:** All three — organic search growth, a learning/community platform, and monetization/support. Planning should run these as parallel tracks, while still starting with the low-risk performance and SEO quick wins.
2. **Indexing:** Index the glossary, blog hub, and related content pages. Revisit the `noindex` decisions and add the appropriate pages to the sitemap.
3. **Next step:** Write this document first. Implementation of the P0 payload fixes, dark-mode fix, and other items comes after the doc is reviewed.

---

I reviewed the repo end-to-end, ran a production build, measured the main routes, and checked what actually crosses the server→client boundary. No code changes were made.

Short version: the site is structurally solid, but it ships far more data and JavaScript than it needs to. There is one architectural issue behind most of the performance problems, plus a dark-mode bug that will bite as soon as you expose a theme toggle.

## Priority overview

| Priority | Improvement | Impact | Effort |
|---|---|---|---|
| P0 | Stop sending full MDX `content` to client components | Cuts 40–70% of HTML/RSC payload on glossary, search, articles, author pages | 1–2 days |
| P0 | Fix Tailwind dark variant + expose `ThemeToggle` | Makes dark mode actually work | 1–2 hours |
| P1 | Fix search/mobile overlays: portal, focus trap, scroll lock | Real UX + accessibility bug | ~1 day |
| P1 | Fix loading files, empty support page, 404/error states | Removes blank/mismatched screens | ~1 day |
| P1 | Revisit `noindex` on glossary and blog hub; fix `llms.txt` | 226 glossary pages are currently invisible to Google | 1–2 days |
| P1 | Replace layout-level framer-motion + client Prism | Lower JS and hydration cost on every page | 2–3 days |
| P1 | Compress images and fonts | Faster LCP, smaller image, better social previews | 2–3 hours |
| P2 | Build features on the existing frontmatter | Series, paths, CTF/CVE hubs, quizzes | 1–6 weeks |

## Performance

Measured from the production build:

| Route | HTML raw | HTML gzip | Unique JS gzip |
|---|---:|---:|---:|
| `/fa/glossary` | 770 KB | 120 KB | 280 KB |
| `/fa/blog/what-is-ssrf` | 1.17 MB | 209 KB | 310 KB |
| `/fa/search` | 174 KB | 40 KB | 298 KB |
| `/fa` | 224 KB | 36 KB | — |
| `/fa/authors/parhamf` | 211 KB | 47 KB | — |

### 1. The biggest leak: glossary terms inside articles

`components/glossary/glossary-term-mdx.tsx` passes the entire `GlossaryTerm` object — including the full MDX `content` — plus `relatedTerms` (also with full content) into the client component `components/glossary/glossary-term-sheet.tsx`.

The FA SSRF article uses `<GlossaryTerm>` 43 times. That produces roughly **650 KB of the article's 1.17 MB HTML** as RSC flight data, mostly repeated glossary bodies. The drawer only uses `term.term`, `shortDefinition`, `category`, `difficulty`, `tags`, `url`, and related `slug/term/url` — it never renders `content`.

Fix:
- Define a `GlossaryTermPreview` type with only the fields the drawer needs.
- Strip `content` from both `term` and `relatedTerms` in `glossary-term-mdx.tsx`.
- Ideally render **one shared drawer** for the article instead of 43 separate Vaul/Radix drawers. Each reference currently hydrates its own drawer state.

This alone should cut the longest article pages by more than half.

### 2. The glossary index sends all 226 terms with full content

`app/[locale]/glossary/page.tsx` calls `getAllGlossaryTerms()` and passes the result straight to `GlossaryIndexClient`. Each term includes `content`, but the client only needs metadata for filtering and cards.

Fix: map to a preview DTO on the server. The 770 KB page should drop to well under 150 KB.

### 3. Search and cards send full `Post[]` with content

- `app/[locale]/search/page.tsx` → `SearchPageClient` sends every post including `content`; `hooks/useFilteredPosts.ts` indexes `content` with Fuse.
- `components/hero/LatestPostClient.tsx` is a client component receiving pinned posts with full content.
- `components/blog-year-section.tsx` is a client component receiving grouped posts with full content.
- `app/[locale]/authors/parhamf/page.tsx` and `zal/page.tsx` pass posts with content into client components.

Fix: introduce `type PostCard = Omit<Post, "content">` and map before the client boundary. For search, either drop `content` from the Fuse keys or add a small plain-text `searchText`/excerpt field. With only a handful of posts this is not huge today, but it makes the search payload scale badly as content grows.

A good rule: **only the blog post page should ever hold `post.content`.** Everything else should use a card/search DTO. A lint rule or a separate `ClientPost` type would prevent regressions.

### 4. JavaScript weight

Every route carries ~280–310 KB gzip of JS. The main contributors:

- **framer-motion in the layout**: `SiteFooter`, `LocaleTransition`, `NavigationProgress`, `BackToTop`, and the entire `SiteHeader` are client components. `LocaleTransition` also animates the whole `<main>` on every navigation. Replace layout-level animations with CSS, or keep motion only in interactive islands.
- **Client-side Prism**: `components/mdx/code-block.tsx` is `"use client"` and imports `prism-react-renderer`. Every code block hydrates a highlighter. Move highlighting to the server at build time (Shiki or server-side Prism) and keep only the copy button client-side.
- **Search dialog and mobile menu** are large client components inside an already client header. Split the header into a server shell with small client islands.
- `@next/bundle-analyzer` is already a dev dependency. Run it once to confirm which chunk is framer-motion vs Radix vs Fuse.

### 5. Fonts and images

- `public/fonts` is 8.6 MB with many unused weights/italics and the whole Vazir Code family. `app/fonts.css` declares 21 `@font-face` rules. Use the variable fonts already present (`Vazirmatn[wght].woff2`, `Geist[wght].woff2`, `GeistMono[wght].woff2`), preload the regular weight, and remove the unused files from the Docker image.
- Blog thumbnails are 1.4–2 MB PNGs; profile images are 1.2–1.4 MB; `og-default.png` is 1.7 MB and is served raw to social crawlers and RSS. Convert sources to WebP/AVIF at sensible dimensions (1200×675 for thumbnails, 256×256 for avatars, 1200×630 for OG). `next/image` helps on-page, but it does not fix the OG image or the decode cost of the source files.

### 6. Caching and rendering

- The blog index is dynamic because it awaits `searchParams` for `?category=`. Make it static and filter client-side, or generate static category routes. With only a few posts, a full server round-trip for a category chip is unnecessary.
- `unstable_cache` is imported in `lib/blog.ts` but unused. Content parsing is cheap today because there are only 3 posts per locale; the glossary is the expensive one. If the glossary is used from dynamic routes, wrap it in `cache()`/`unstable_cache`.
- `/api/search` re-parses posts on each request. A prebuilt JSON index or `unstable_cache` would be cleaner.

## UX

### Navigation and search

- **Search overlay inside the header**: both `SiteSearchDialog` and `MobileMenu` render `fixed` elements inside `<header className="... backdrop-blur-sm">`. `backdrop-filter` can create a containing block for fixed descendants, which can clip or misposition the overlay. Portal both to `document.body` to be safe.
- **No focus trap or scroll lock** in the search dialog. It has `role="dialog"` and Escape handling, but Tab can move behind the overlay and the page can scroll. Use a Radix Dialog or a small focus-trap.
- **Mobile menu** has no dialog semantics, no Escape handling, and no focus trap. The close button also lacks an `aria-label`.
- Add `⌘K` / `Ctrl+K` to open search, and show the shortcut in the button tooltip. For a research site, this is a high-value, low-effort improvement.
- Localize hardcoded English labels such as `"Open navigation"`, `"Back to top"`, and `"Clear"`.

### Mobile

- `MobileMenu` forces `dir="ltr"` even on Farsi, so the Farsi menu is laid out left-to-right. Use `dir={getDirection(locale)}`.
- `MobileBottomNav` hardcodes `bg-zinc-900/90` and `text-zinc-400`; it stays dark in light mode. Make it theme-aware.
- The bottom nav can cover page content; add mobile bottom padding to `<main>`.
- `BackToTop` sits at `bottom-6 left-4` and can overlap the centered bottom nav on small screens. Move it above the nav or hide it on mobile.

### Reading experience

- Add a reading-progress indicator for articles (the existing `NavigationProgress` is route-level, not article-level).
- Add bookmarks/reading list via `localStorage`; no account needed.
- Add a “back to blog” breadcrumb and keep `PostNav`.
- Consider Giscus comments and a lightweight reaction row. This is the cheapest community feature.
- Add a newsletter capture on the blog and glossary pages. RSS already exists, which is good.

### States and edge cases

- `components/support/SupportPageClient.tsx` returns `null` until `useEffect` runs, so the support page has no server-rendered content. Remove the mounted gate or render a server shell/skeleton.
- `app/[locale]/loading.tsx` is a homepage-specific 330-line skeleton, but it applies to every route under `[locale]`. Navigating to `/blog` shows the homepage skeleton.
- `app/[locale]/blog/blog-loading.tsx` and `app/[locale]/blog/[slug]/slug-loading.tsx` are named so they are never picked up by Next. Rename them to `loading.tsx` in their route segments.
- Add `not-found.tsx` and `error.tsx` under `[locale]` so 404s and runtime errors use the site shell.
- The blog category filter currently causes a full navigation and a dynamic render. Make it client-side until the archive is large enough to need server filtering.

### Trust and correctness

- `lib/categories_and_authors.ts` still has placeholder social links: `https://x.com/parham_handle`, `https://github.com/parham`, `https://t.me/parham_channel`, `https://x.com/zal_handle`. These are also emitted in `sameAs` JSON-LD on author pages. Replace them with real profiles or remove them.
- `public/llms.txt` says the canonical is `https://kavlabs.vercel.app`, while production is `https://kavlabs.ir`. Fix the domain and add direct links to the glossary and key posts.
- `components/structured-data.tsx` injects `JSON.stringify(data)` without escaping `<`. Low risk with trusted MDX, but `JSON.stringify(data).replace(/</g, "\\u003c")` is a one-line hardening.

## UI

### Bugs to fix first

- **Dark mode is only half-wired.** `app/globals.css` defines `.dark` tokens, but there is no `@custom-variant dark`. The built CSS shows `dark:` utilities compiled under `@media (prefers-color-scheme: dark)`. So class-based theming changes the CSS variables but not the `dark:` utilities. Add:
  ```css
  @custom-variant dark (&:where(.dark, .dark *));
  ```
  Then render the existing `components/theme-toggle.tsx` in the desktop and mobile header. Use `resolvedTheme` inside the toggle, not `theme`, so it reflects the actual system state.
- **Malformed `.prose h2` rule** in `app/globals.css` around lines 266–285: the `.font-farsi` rule is accidentally nested inside `.prose h2`. Move it out; otherwise Farsi heading styling is fragile.
- **Invalid HSL colors** in `app/[locale]/tags/page.tsx`: `hsl(var(--background))` and `hsl(var(--border))` are used with OKLCH tokens, so the background and grid are invalid. Use `var(--background)` / `var(--border)` directly or wrap with `color-mix`.
- The desktop header forces `dir="rtl"` even on English. Use `getDirection(locale)` and let the nav order follow the locale.
- `BlogCard` has its thumbnail block commented out, while article headers use large images. Decide on one card visual language; if cards should have images, restore the `next/image` block with a fixed aspect ratio.

### Typography and layout

- The type scale is unusually large: `--text-base` is 18px, 19px on tablet, 20px on desktop; `text-sm` is 16px and `text-xs` is 14px. That is a deliberate readability choice for Farsi, but it makes English UI feel oversized. Consider a locale-specific scale or document the intent.
- The blog index groups 3 posts by year and month. That is a lot of scaffolding for a small archive. Simplify to a clean list until there are enough posts to justify year grouping.
- The footer is a client component with framer-motion entrance animations on every page. Make it a server component with CSS hover states; the animation is not worth the JS.
- `LocaleTransition` animates the entire main content on every route/locale change. It adds framer-motion to all pages and can cause a visible flash. Remove it or restrict it to an actual locale switch.
- Code blocks have a good copy button, but highlighting is client-side and the theme is driven by `resolvedTheme`. If you move to server highlighting, generate both light/dark token styles or use CSS variables so theme switching is instant.

## New feature ideas

The most interesting finding: the content model is already ahead of the UI. `lib/blog.ts` defines `series`, `seriesPart`, `seriesTotal`, `prerequisites`, `skills`, `tools`, `cves`, `ctfEvent`, `challengeSlug`, `hasQuiz`, `hasLab`, and `labMinutes`, plus helpers like `getAllSeries`, `getPostsByTool`, `getPostsByCve`, and `getRoadmapPosts`. **None of those fields are used by any current post, and none of those helpers are called anywhere.** That is a ready-made foundation for features.

| Feature | Model to borrow from | Effort | Why it fits |
|---|---|---|---|
| Glossary backlinks + indexable term pages | HackTricks wiki | S | You already embed `<GlossaryTerm>` in posts. Show “Mentioned in N posts” on each term page and add `DefinedTerm` JSON-LD. This turns 226 hidden pages into an internal-linking engine. |
| Learning paths / roadmaps | PortSwigger Academy, roadmap.sh | M | Use `difficulty`, `prerequisites`, `skills`, and `tools` to generate ordered paths with progress checkboxes in `localStorage`. |
| Series pages | PortSwigger, personal tutorial series | S | Use `series`, `seriesPart`, `seriesTotal`. Auto-generate a series index and prev/next navigation. |
| CTF / CVE hubs | CTFtime, HackerOne Hacktivity | M | Use `ctfEvent`, `challengeSlug`, and `cves` to build event pages, writeup indexes, and CVE-tagged research feeds. |
| Quizzes and lightweight labs | PortSwigger labs, TryHackMe rooms | M–L | Use `hasQuiz`, `hasLab`, and `labMinutes`. Start with 3–5 question quizzes and “reproduce this” checklists; embedded labs can come later. |
| Payload / cheatsheet library | PayloadsAllTheThings, HackTricks | M | Structured MDX snippets with copy buttons, tags, and search. Reuse the existing code-block component. |
| Newsletter + weekly digest | Security research newsletters | S | Combine the RSS feed with a Buttondown/Resend capture form. High retention value, low build cost. |
| Comments + reactions | Giscus / Utterances | S | Static-site friendly; no account system required. |
| Bookmarks / reading list | Dev.to, Medium | S | `localStorage` only; show “continue reading” on the homepage. |
| Command palette | Linear, GitHub | S | One `⌘K` surface for posts, glossary terms, tags, and pages. Builds on the existing search dialog. |
| AI Q&A over your content | Perplexity-style research assistant | L | Use `llms.txt`, post/glossary chunks, and citations back to your pages. Differentiating for a bilingual security site. |
| Accounts + progress dashboard | PortSwigger Academy | L | Required for cross-device quiz/lab progress, streaks, and a hall of fame. |
| PWA / offline reading | MDN, documentation sites | M | Useful for readers on unreliable connections; cache articles and glossary terms. |
| Translation workflow | Bilingual editorial sites | M | A small internal dashboard showing which posts/terms lack a sibling in the other language. |

If I were choosing for the next quarter: start with **glossary backlinks + indexable term pages**, then **series/learning paths**, then **quizzes/newsletter**. Those reuse the schema and content you already have, rather than requiring a new content type.

## Suggested sequence

**Week 1 — quick wins**
1. Strip `content` from glossary previews, search/card DTOs, and author pages.
2. Add `@custom-variant dark` and render the theme toggle.
3. Fix the support page's mounted gate, loading file names, and `.prose`/tags CSS bugs.
4. Replace placeholder social links and fix `llms.txt`.
5. Compress OG/thumbnails/profile images.

**Weeks 2–4 — experience and growth**
1. Search/mobile overlay portal, focus trap, scroll lock, `⌘K`.
2. Index the glossary and blog hub; add glossary terms and categories to the sitemap; add `DefinedTerm` schema.
3. Replace layout framer-motion with CSS; move code highlighting to the server.
4. Add 404/error pages, bookmarks, Giscus, and newsletter capture.

**Next quarter — features**
1. Glossary backlinks and “mentioned in” sections.
2. Series pages and learning paths using the existing frontmatter.
3. CTF/CVE hubs.
4. Quizzes/labs and a progress dashboard (accounts only if the quiz/lab usage justifies it).

## One engineering risk

`next.config.ts` sets `typescript.ignoreBuildErrors: true` and `eslint.ignoreDuringBuilds: true`. The build succeeds, but `tsc --noEmit` reports around 50 errors, including the support page's `Dictionary` import and the MDX code-block props. That means type regressions can ship silently. Fix the errors and remove the flags; at minimum, run `tsc --noEmit` in CI.

## Questions and answers

1. **What is the main goal for the next 3 months** — organic search growth (Persian security content), building a learning/community platform, or monetization/support? The answer changes whether the first move is indexing the glossary or building labs/accounts.
   - **Answer:** All of them. Run the three tracks in parallel, starting with the shared quick wins.
2. **Are the `noindex` decisions intentional?** The sitemap comment says they are, but 226 glossary pages and the blog hub are currently excluded. If the content is original, I would index the glossary and blog hub first; if it is intentionally thin/duplicate, leave it and focus on features instead.
   - **Answer:** We should index them — the glossary, blog hub, and related content pages.
3. **Do you want me to start implementing the P0 payload fixes and dark-mode fix now**, or would you prefer a detailed task breakdown/PR plan before any code changes?
   - **Answer:** First write this document. Implementation comes after.
