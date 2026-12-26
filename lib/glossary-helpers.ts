// lib/glossary-helpers.ts
// Client-safe helper functions (no Node.js APIs)

export type GlossaryDifficulty = "beginner" | "intermediate" | "advanced";

export type GlossaryFrontmatter = {
  slug: string;
  term: string;
  abbreviation?: string;
  shortDefinition: string;
  category: string;
  tags: string[];
  relatedTerms: string[];
  language: string;
  hasTranslation: boolean;
  translationSlug?: string;
  difficulty?: GlossaryDifficulty;
  lastUpdated?: string;
  sources: string[];
};

export type GlossaryTerm = GlossaryFrontmatter & {
  locale: "en" | "fa";
  content: string;
  url: string;
};

/**
 * Client-safe glossary DTO for index cards, filters and the term drawer.
 * Strips the MDX `content`, `relatedTerms` and `sources` fields.
 */
export type GlossaryTermPreview = Pick<
  GlossaryTerm,
  | "slug"
  | "term"
  | "abbreviation"
  | "shortDefinition"
  | "category"
  | "tags"
  | "difficulty"
  | "url"
>;

/** Minimal related-term link used inside the glossary term drawer. */
export type GlossaryTermLink = Pick<GlossaryTerm, "slug" | "term" | "url">;

// Get difficulty badge colors (client-safe)
export function getDifficultyColor(difficulty?: string) {
  switch (difficulty) {
    case "beginner":
      return {
        bg: "bg-primary/10",
        text: "text-primary",
        border: "border-primary/20",
      };
    case "intermediate":
      return {
        bg: "bg-chart-4/10",
        text: "text-chart-4",
        border: "border-chart-4/20",
      };
    case "advanced":
      return {
        bg: "bg-destructive/10",
        text: "text-destructive",
        border: "border-destructive/20",
      };
    default:
      return {
        bg: "bg-muted",
        text: "text-muted-foreground",
        border: "border-border",
      };
  }
}