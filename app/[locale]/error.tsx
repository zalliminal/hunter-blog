"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, Home, RotateCcw, Search } from "lucide-react";
import { DEFAULT_LOCALE, getDirection, isLocale, type Locale } from "@/lib/i18n";

const COPY = {
  fa: {
    code: "خطای غیرمنتظره",
    title: "مشکلی پیش آمد",
    description:
      "در نمایش این صفحه خطایی رخ داد. می‌توانید دوباره تلاش کنید یا به صفحه اصلی برگردید.",
    retry: "تلاش دوباره",
    home: "بازگشت به صفحه اصلی",
    search: "جستجو در بلاگ",
  },
  en: {
    code: "UNEXPECTED ERROR",
    title: "Something went wrong",
    description:
      "An error occurred while rendering this page. You can try again or head back home.",
    retry: "Try again",
    home: "Back to home",
    search: "Search the blog",
  },
} as const;

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const segment = pathname?.split("/")[1];
  const locale: Locale = isLocale(segment) ? segment : DEFAULT_LOCALE;
  const isFa = locale === "fa";
  const dir = getDirection(locale);
  const t = COPY[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      dir={dir}
      data-locale={locale}
      className={`flex min-h-[60vh] items-center justify-center py-12 ${isFa ? "font-farsi" : ""}`}
    >
      <div className="w-full max-w-lg rounded-3xl border border-border/70 bg-card/60 px-6 py-10 text-center shadow-xl backdrop-blur-md sm:px-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-5 text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
          {t.code}
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {t.title}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {t.description}
        </p>

        {error.digest && (
          <p className="mx-auto mt-4 inline-flex items-center rounded-lg bg-muted/60 px-3 py-1.5 font-mono text-[10px] text-muted-foreground/70">
            {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:opacity-90 active:scale-95 sm:px-5 sm:py-3"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.retry}
          </button>

          <Link
            href={`/${locale}/`}
            className="inline-flex items-center gap-2 rounded-md border border-border/60 bg-background/60 px-4 py-2.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-md transition-all duration-200 hover:border-primary/50 hover:bg-muted sm:px-5 sm:py-3"
          >
            <Home className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {t.home}
          </Link>

          <Link
            href={`/${locale}/search`}
            className="inline-flex items-center gap-2 rounded-md border border-border/60 bg-background/60 px-4 py-2.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-md transition-all duration-200 hover:border-primary/50 hover:bg-muted sm:px-5 sm:py-3"
          >
            <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {t.search}
          </Link>
        </div>
      </div>
    </div>
  );
}
