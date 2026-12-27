// app/not-found.tsx
// Minimal root fallback for notFound() thrown above the [locale] layout.
// Unmatched URLs and unknown dynamic params are handled by
// app/global-not-found.tsx, while in-locale misses use app/[locale]/not-found.tsx.
// Keep this file free of client components: it is part of every route's tree.
import type { Metadata } from "next";
import { DEFAULT_LOCALE, getDirection } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "404",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootNotFound() {
  const dir = getDirection(DEFAULT_LOCALE);

  return (
    <html lang={DEFAULT_LOCALE} dir={dir} suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <div
          dir={dir}
          data-locale={DEFAULT_LOCALE}
          className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"
        >
          <p className="text-6xl font-bold opacity-20">۴۰۴</p>
          <h1 className="text-xl font-semibold">صفحه پیدا نشد</h1>
          <p className="text-sm text-muted-foreground">
            مسیر مورد نظر وجود ندارد یا جابه‌جا شده است.
          </p>
          <div className="flex gap-3 text-sm">
            <a
              href={`/${DEFAULT_LOCALE}`}
              className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground"
            >
              بازگشت به صفحه اصلی
            </a>
            <a
              href="/en"
              className="rounded-md border border-border px-4 py-2 font-semibold text-foreground"
            >
              English
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
