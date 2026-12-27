// app/[locale]/blog/page.tsx
import type { Metadata } from "next";
import { BlogArchive } from "@/components/blog-archive";
import { getAllPosts, toPostCard } from "@/lib/blog";
import type { Locale } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale, getDictionary } from "@/lib/i18n";

type PageParams = { locale: Locale };

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = await getDictionary(locale);
  return {
    title: dict.nav.blogIndexTitle,
    description: dict.nav.blogIndexDescription,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: `/${locale}/blog`,
      languages: { fa: "/fa/blog", en: "/en/blog", "x-default": "/fa/blog" },
    },
  };
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = await getDictionary(locale);
  const posts = (await getAllPosts(locale)).map(toPostCard);

  return (
    <BlogArchive
      locale={locale}
      posts={posts}
      title={dict.nav.blogIndexTitle}
      description={dict.nav.blogIndexDescription}
    />
  );
}
