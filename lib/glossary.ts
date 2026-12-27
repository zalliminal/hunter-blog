// lib/glossary.ts
// SERVER-ONLY - Uses Node.js fs APIs
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Locale } from "./i18n";
import type {
  GlossaryTerm,
  GlossaryTermLink,
  GlossaryTermPreview,
} from "./glossary-helpers";

const CONTENT_DIR = path.join(process.cwd(), "content");

const GlossaryFrontmatterSchema = z.object({
  slug: z.string(),
  term: z.string(),
  abbreviation: z.string().optional(),
  shortDefinition: z.string(),
  category: z.string(),
  tags: z.array(z.string()).default([]),
  relatedTerms: z.array(z.string()).default([]),
  language: z.string(),
  hasTranslation: z.boolean().default(false),
  translationSlug: z.string().optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  lastUpdated: z.string().optional(),
  sources: z.array(z.string()).default([]),
});

// Re-export types from helpers for convenience
export type {
  GlossaryTerm,
  GlossaryFrontmatter,
  GlossaryDifficulty,
  GlossaryTermPreview,
  GlossaryTermLink,
} from "./glossary-helpers";

export function toGlossaryTermPreview(term: GlossaryTerm): GlossaryTermPreview {
  return {
    slug: term.slug,
    term: term.term,
    abbreviation: term.abbreviation,
    shortDefinition: term.shortDefinition,
    category: term.category,
    tags: term.tags,
    difficulty: term.difficulty,
    url: term.url,
  };
}

export function toGlossaryTermLink(term: GlossaryTerm): GlossaryTermLink {
  return {
    slug: term.slug,
    term: term.term,
    url: term.url,
  };
}

function getLocaleDir(locale: Locale): string {
  return path.join(CONTENT_DIR, "glossary", locale);
}

export function getAllGlossarySlugs(locale: Locale): string[] {
  const dir = getLocaleDir(locale);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

export const getGlossaryTermBySlug = cache(function getGlossaryTermBySlug(
  locale: Locale,
  slug: string,
): GlossaryTerm | null {
  const dir = getLocaleDir(locale);
  // Canonical slug is always the filename — frontmatter slugs may drift, but
  // routes, alternates and relatedTerms all resolve against file paths.
  const canonicalSlug = path.basename(slug, ".mdx");
  const fullPath = path.join(dir, `${canonicalSlug}.mdx`);
  if (!fs.existsSync(fullPath)) return null;

  const source = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(source);

  const parsed = GlossaryFrontmatterSchema.safeParse(data);
  if (!parsed.success) {
    console.error("Invalid frontmatter in", fullPath, parsed.error);
    return null;
  }

  const frontmatter = parsed.data;

  return {
    ...frontmatter,
    slug: canonicalSlug,
    // Both locales use identical filenames, so a translated term's slug is
    // always the same canonical slug in the other locale.
    translationSlug: frontmatter.hasTranslation
      ? canonicalSlug
      : frontmatter.translationSlug,
    locale,
    content,
    url: `/${locale}/glossary/${canonicalSlug}`,
  };
});

function readAllGlossaryTerms(locale: Locale): GlossaryTerm[] {
  const slugs = getAllGlossarySlugs(locale);
  const terms = slugs
    .map((slug) => getGlossaryTermBySlug(locale, slug))
    .filter((t): t is GlossaryTerm => !!t);

  // Sort alphabetically by term name
  return terms.sort((a, b) => a.term.localeCompare(b.term, locale));
}

const getCachedAllGlossaryTerms = unstable_cache(
  async (locale: Locale): Promise<GlossaryTerm[]> =>
    readAllGlossaryTerms(locale),
  ["glossary-all-terms"],
  { revalidate: 3600, tags: ["glossary"] },
);

export const getAllGlossaryTerms = cache(
  function getAllGlossaryTerms(locale: Locale): Promise<GlossaryTerm[]> {
    return getCachedAllGlossaryTerms(locale);
  },
);

export async function getGlossaryTermsByCategory(
  locale: Locale,
  category: string,
): Promise<GlossaryTerm[]> {
  const terms = await getAllGlossaryTerms(locale);
  return terms.filter((term) => term.category === category);
}

export async function getAllGlossaryCategories(
  locale: Locale,
): Promise<string[]> {
  const terms = await getAllGlossaryTerms(locale);
  const categories = new Set<string>();
  terms.forEach((term) => {
    if (term.category) categories.add(term.category);
  });
  return Array.from(categories).sort((a, b) => a.localeCompare(b, locale));
}

export function getRelatedGlossaryTerms(
  term: GlossaryTerm,
  locale: Locale,
): GlossaryTerm[] {
  if (!term.relatedTerms || term.relatedTerms.length === 0) return [];

  return term.relatedTerms
    .map((slug) => getGlossaryTermBySlug(locale, slug))
    .filter((t): t is GlossaryTerm => !!t);
}

export async function searchGlossaryTerms(
  locale: Locale,
  query: string,
): Promise<GlossaryTerm[]> {
  const terms = await getAllGlossaryTerms(locale);
  const lowerQuery = query.toLowerCase().trim();

  if (!lowerQuery) return terms;

  return terms.filter((term) => {
    const searchableText = [
      term.term,
      term.abbreviation,
      term.shortDefinition,
      term.category,
      ...term.tags,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(lowerQuery);
  });
}
