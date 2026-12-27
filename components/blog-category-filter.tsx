// components/blog-category-filter.tsx
'use client';

import { CATEGORY_IDS, getCategory, type CategoryId } from "@/lib/categories_and_authors";
import type { Locale } from "@/lib/i18n";
import { X } from "lucide-react";

interface BlogCategoryFilterProps {
  locale: Locale;
  selectedCategory: CategoryId | null;
  onSelect: (categoryId: CategoryId | null) => void;
}

export function BlogCategoryFilter({
  locale,
  selectedCategory,
  onSelect,
}: BlogCategoryFilterProps) {
  const isRTL = locale === "fa";

  const filterLabel = locale === "fa" ? "فیلتر بر اساس دسته" : "Filter by category";
  const clearLabel = locale === "fa" ? "پاک کردن فیلتر" : "Clear filter";

  return (
    <div className="space-y-3 pb-6 border-b border-border" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
          {filterLabel}
        </span>
        {selectedCategory && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            {clearLabel}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORY_IDS.map((categoryId) => {
          const category = getCategory(categoryId);
          const isSelected = selectedCategory === categoryId;

          return (
            <button
              key={categoryId}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(isSelected ? null : categoryId)}
              className={`relative group px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 border ${
                isSelected
                  ? `${category.color.bg} ${category.color.text} border-transparent`
                  : `border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground`
              }`}
            >
              {category.label[locale]}
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-0.5 w-full rounded-md transition-all duration-200"
                  style={{
                    backgroundColor: category.color.oklch,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
