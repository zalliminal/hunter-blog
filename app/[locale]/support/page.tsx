// app/[locale]/support/page.tsx
import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";
import SupportPageClient from "@/components/support/SupportPageClient";

const FA_FONT_CLASS = "font-[family-name:var(--font-farsi)]";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isFa = locale === "fa";

  return {
    title: isFa ? "حمایت از کاولبز" : "Support KavLabs",
    description: isFa
      ? "از کاولبز حمایت کنید و به ما کمک کنید تا محتوای آموزشی رایگان و باکیفیت تولید کنیم"
      : "Support KavLabs and help us create free, high-quality educational content",
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SupportPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isFa = locale === "fa";
  const fontClassName = isFa ? FA_FONT_CLASS : undefined;

  return (
    <div className="min-h-screen">
      <SupportPageClient
        locale={locale}
        isFa={isFa}
        fontClassName={fontClassName}
      />
    </div>
  );
}
