"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/i18n";

/**
 * Switches the locale segment of the current path while preserving the rest
 * of the route (e.g. /fa/blog/post -> /en/blog/post).
 */
export function LanguageSwitcher({
  locale,
  compact,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const otherLocale = LOCALES.find((l) => l !== locale) ?? "en";

  function handleToggle() {
    if (!pathname) return;
    const segments = pathname.split("/");
    if (segments.length > 1 && LOCALES.includes(segments[1] as Locale)) {
      segments[1] = otherLocale;
    } else {
      segments.splice(1, 0, otherLocale);
    }
    router.push(segments.join("/") || "/");
  }

  const label = otherLocale === "fa" ? "فارسی" : otherLocale.toUpperCase();
  const ariaLabel =
    otherLocale === "fa" ? "تغییر زبان به فارسی" : "Switch language to English";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={ariaLabel}
      className={`rounded-full border border-border bg-background/5 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-md transition-colors hover:border-primary hover:bg-primary/10 hover:text-foreground active:scale-95 ${
        otherLocale === "fa" ? "font-farsi" : ""
      }`}
    >
      {compact ? otherLocale.toUpperCase() : label}
    </button>
  );
}
