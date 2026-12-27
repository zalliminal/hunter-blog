import Link from "next/link";
import { getDirection, type Locale, type NavDictionary } from "@/lib/i18n";
import { SearchProvider } from "@/components/header/search-provider";
import { PrimaryNav } from "@/components/header/primary-nav";
import { MobileHeaderActions } from "@/components/header/mobile-nav";

type SiteHeaderProps = {
  locale: Locale;
  dict: NavDictionary;
};

/**
 * Server shell — only the nav islands ship JavaScript.
 */
export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const dir = getDirection(locale);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-sm transition-colors">
      <SearchProvider locale={locale}>
        {/* Desktop nav */}
        <div
          dir={dir}
          className="mx-auto hidden max-w-5xl items-center justify-between px-4 py-3 md:flex md:px-6"
        >
          <Link
            href={`/${locale}`}
            className="text-sm font-bold uppercase tracking-[0.2em] transition-transform duration-300 hover:-translate-y-0.5"
          >
            KavLabs
          </Link>
          <PrimaryNav locale={locale} dict={dict} />
        </div>

        {/* Mobile nav */}
        <div
          dir={dir}
          className="flex items-center justify-between px-4 py-3 md:hidden"
        >
          <Link
            href={`/${locale}`}
            className="text-sm font-bold uppercase tracking-[0.2em] transition-transform duration-300 hover:-translate-y-0.5"
          >
            KavLabs
          </Link>
          <MobileHeaderActions locale={locale} dict={dict} />
        </div>
      </SearchProvider>
    </header>
  );
}
