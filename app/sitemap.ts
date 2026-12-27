import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";
import { LOCALES } from "@/lib/i18n";
import { getAllPosts, getTagSummaries } from "@/lib/blog";
import { getAllGlossaryTerms, getAllGlossarySlugs } from "@/lib/glossary";
import { AUTHOR_IDS } from "@/lib/categories_and_authors";

/**
 * Indexable routes:
 *   - Homepage /{locale}
 *   - Hubs: /blog, /categories, /tags, /authors, /glossary
 *   - Blog posts /{locale}/blog/{slug}
 *   - Author profiles /{locale}/authors/{id}
 *   - Tag pages /{locale}/tags/{slug}
 *   - Glossary terms /{locale}/glossary/{slug}
 *
 * Search, support, changelog and academy remain `robots.noindex` by design
 * and are intentionally omitted.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];
  const now = new Date();

  for (const locale of LOCALES) {
    const basePath = `/${locale}`;
    const otherLocale = locale === "fa" ? "en" : "fa";

    const pairLanguages = (path: string) => ({
      en: `/en${path}`,
      fa: `/fa${path}`,
      "x-default": `/fa${path}`,
    });

    // Homepage
    entries.push({
      url: `${siteUrl}${basePath}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: pairLanguages("") },
    });

    // Hubs
    entries.push(
      {
        url: `${siteUrl}${basePath}/blog`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.9,
        alternates: { languages: pairLanguages("/blog") },
      },
      {
        url: `${siteUrl}${basePath}/categories`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: { languages: pairLanguages("/categories") },
      },
      {
        url: `${siteUrl}${basePath}/tags`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.6,
        alternates: { languages: pairLanguages("/tags") },
      },
      {
        url: `${siteUrl}${basePath}/authors`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: { languages: pairLanguages("/authors") },
      },
      {
        url: `${siteUrl}${basePath}/glossary`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: { languages: pairLanguages("/glossary") },
      },
    );

    // Author profiles
    for (const authorId of AUTHOR_IDS) {
      entries.push({
        url: `${siteUrl}${basePath}/authors/${authorId}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: { languages: pairLanguages(`/authors/${authorId}`) },
      });
    }

    // Blog posts — pair hreflang when sibling slug exists in other locale
    const [posts, otherPosts, tags, otherTags, terms] = await Promise.all([
      getAllPosts(locale),
      getAllPosts(otherLocale),
      getTagSummaries(locale),
      getTagSummaries(otherLocale),
      getAllGlossaryTerms(locale),
    ]);
    const otherSlugs = new Set(otherPosts.map((p) => p.slug));

    for (const post of posts) {
      const hasPair = otherSlugs.has(post.slug);
      entries.push({
        url: `${siteUrl}${post.url}`,
        lastModified: new Date(post.updatedAt ?? post.date),
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: hasPair
          ? { languages: pairLanguages(`/blog/${post.slug}`) }
          : undefined,
      });
    }

    // Tag pages — pair hreflang only when the same tag slug exists elsewhere
    const otherTagSlugs = new Set(otherTags.map((tag) => tag.slug));
    for (const tag of tags) {
      const hasPair = otherTagSlugs.has(tag.slug);
      entries.push({
        url: `${siteUrl}${basePath}/tags/${tag.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.4,
        alternates: hasPair
          ? { languages: pairLanguages(`/tags/${tag.slug}`) }
          : undefined,
      });
    }

    // Glossary terms — pair hreflang when the translated slug exists
    const otherGlossarySlugs = new Set(getAllGlossarySlugs(otherLocale));
    for (const term of terms) {
      const pairedSlug =
        term.hasTranslation && term.translationSlug
          ? term.translationSlug
          : term.slug;
      const hasPair = otherGlossarySlugs.has(pairedSlug);
      const faSlug = locale === "fa" ? term.slug : pairedSlug;
      const enSlug = locale === "en" ? term.slug : pairedSlug;
      const lastModified = term.lastUpdated
        ? new Date(term.lastUpdated)
        : now;
      entries.push({
        url: `${siteUrl}${term.url}`,
        lastModified: Number.isNaN(lastModified.getTime()) ? now : lastModified,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: hasPair
          ? {
              languages: {
                fa: `/fa/glossary/${faSlug}`,
                en: `/en/glossary/${enSlug}`,
                "x-default": `/fa/glossary/${faSlug}`,
              },
            }
          : undefined,
      });
    }
  }

  return entries;
}
