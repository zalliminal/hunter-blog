// app/global-not-found.tsx (requires experimental.globalNotFound)
// Rendered by Next.js for unmatched URLs, bypassing layouts. It therefore
// provides its own document, global styles, theme provider, localized chrome
// and reads the locale from the x-pathname header set by proxy.ts.
import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "./fonts.css";
import { ThemeProvider } from "@/components/theme-provider";
import NotFoundClient from "@/components/not-found-client";
import { LocaleChrome } from "@/components/locale-chrome";
import { getDirection, getLocaleFromPathname } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "404",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function GlobalNotFound() {
  const requestHeaders = await headers();
  const locale = getLocaleFromPathname(requestHeaders.get("x-pathname"));
  const dir = getDirection(locale);

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href={
            locale === "fa"
              ? "/fonts/Vazirmatn[wght].woff2"
              : "/fonts/Geist[wght].woff2"
          }
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <LocaleChrome locale={locale}>
            <NotFoundClient locale={locale} />
          </LocaleChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
