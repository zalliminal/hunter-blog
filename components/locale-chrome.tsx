import type { ReactNode } from "react";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { MobileBottomNav } from "@/components/header/mobile-bottom-nav";
import { SiteFooter } from "@/components/footer";
import { BackToTop } from "@/components/back-to-top";
import { NavigationProgress } from "@/components/NavigationProgress";
import { getDictionary, type Locale } from "@/lib/i18n";

/**
 * Shared page chrome (header, navigation progress, main, back-to-top, mobile
 * bottom nav, footer). Used by the locale layout and by the root not-found
 * document so 404s render with the same navigation as regular pages.
 */
export async function LocaleChrome({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const dict = await getDictionary(locale);

  return (
    <div data-locale={locale} className="flex min-h-screen flex-col">
      <SiteHeader locale={locale} dict={dict.nav} />
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      {/* w-full + min-w-0 keep the flex item from expanding to its content's
          min-content width (wide code blocks/tables) on small screens. */}
      <main className="mx-auto w-full min-w-0 max-w-5xl px-4 pb-28 pt-8 md:px-6 md:pb-16">
        {children}
        <BackToTop locale={locale} />
      </main>
      <MobileBottomNav locale={locale} dict={dict.nav} />
      <SiteFooter locale={locale} />
    </div>
  );
}
