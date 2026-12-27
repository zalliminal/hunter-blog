import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  LOCALES,
  getDirection,
  getDictionary,
  isLocale,
} from "@/lib/i18n";
import "../globals.css";
import { LocaleChrome } from "@/components/locale-chrome";
import { getSiteUrl } from "@/lib/site";
import { StructuredData } from "@/components/structured-data";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// Only the supported locales exist; unknown first segments (e.g. /foo) render
// the localized 404 instead of silently falling back to the default locale.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = await getDictionary(locale);
  const { brandName, siteTagline, siteDescription, keywords } = dict.nav;
  const siteUrl = getSiteUrl();
  const titleStr = `${brandName} — ${siteTagline}`;
  const canonical = `${siteUrl}/${locale}`;

  return {
    title: {
      default: titleStr,
      template: `%s — ${brandName}`,
    },
    description: siteDescription,
    keywords,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        fa: "/fa",
        en: "/en",
        "x-default": "/fa",
      },
    },
    openGraph: {
      title: titleStr,
      description: siteDescription,
      url: canonical,
      siteName: brandName,
      locale: locale === "fa" ? "fa_IR" : "en_US",
      type: "website",
      images: ["/og-default.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: titleStr,
      description: siteDescription,
    },
  };
}

export default async function LocaleLayout(props: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { children, params } = props;
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dir = getDirection(locale);
  const dict = await getDictionary(locale);
  const siteUrl = getSiteUrl();
  const { brandName, siteTagline, siteDescription } = dict.nav;

  const websiteJsonLd = {
    "@type": "WebSite",
    "@context": "https://schema.org",
    name: `${brandName} — ${siteTagline}`,
    url: `${siteUrl}/${locale}`,
    inLanguage: locale === "fa" ? "fa-IR" : "en-US",
    description: siteDescription,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/${locale}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const orgJsonLd = {
    "@type": "Organization",
    "@context": "https://schema.org",
    name: "KavLabs",
    url: siteUrl,
    sameAs: [
      "https://github.com/parhamf6/hunter-blog",
      "https://t.me/kavlabs_official",
      "https://x.com/kavlabs_official",
    ],
  };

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
        <StructuredData data={[websiteJsonLd, orgJsonLd]} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <LocaleChrome locale={locale}>{children}</LocaleChrome>
      </body>
    </html>
  );
}
