"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Tag,
  LayoutGrid,
  BrainCircuit,
  GraduationCap,
} from "lucide-react";
import type { Locale, NavDictionary } from "@/lib/i18n";
import { getDirection } from "@/lib/i18n";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { useSearch } from "./search-provider";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

type PrimaryNavProps = {
  locale: Locale;
  dict: NavDictionary;
};

export function PrimaryNav({ locale, dict }: PrimaryNavProps) {
  const pathname = usePathname();
  const { openSearch } = useSearch();

  const linkClass = (href: string) => {
    const isHomeActive = href === `/${locale}/` && pathname === href;
    const isActive =
      isHomeActive || (href !== `/${locale}/` && pathname?.startsWith(href));
    return `relative after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:bg-foreground after:transition-all after:duration-200 ${
      isActive
        ? "text-foreground after:w-full"
        : "text-muted-foreground after:w-0 hover:text-foreground hover:after:w-full"
    }`;
  };

  const moreActive =
    pathname?.startsWith(`/${locale}/tags`) ||
    pathname?.startsWith(`/${locale}/glossary`) ||
    pathname?.startsWith(`/${locale}/categories`) ||
    pathname?.startsWith(`/${locale}/search`);

  return (
    <nav className="hidden items-center justify-between gap-4 text-sm md:flex">
      <div className="flex items-center gap-6">
        <Link href={`/${locale}/`} className={linkClass(`/${locale}/`)}>
          {dict.navHome}
        </Link>
        <Link href={`/${locale}/blog`} className={linkClass(`/${locale}/blog`)}>
          {dict.navBlog}
        </Link>
        <Link href={`/${locale}/support`} className={linkClass(`/${locale}/support`)}>
          {dict.navSupport}
        </Link>

        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger
                className={cn(
                  "bg-transparent px-0 text-sm hover:bg-transparent focus:bg-transparent",
                  "data-[state=open]:bg-transparent data-[active]:bg-transparent",
                  moreActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {dict.navMore}
              </NavigationMenuTrigger>

              <NavigationMenuContent>
                <div dir={getDirection(locale)} className="w-54 p-2">
                  <ul className="grid gap-1">
                    <li>
                      <NavigationMenuLink asChild>
                        <Link
                          href={`/${locale}/search`}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
                        >
                          <Search className="h-4 w-4 shrink-0" />
                          <span>{dict.navAdvancedSearch}</span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <li>
                      <NavigationMenuLink asChild>
                        <Link
                          href={`/${locale}/categories`}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
                        >
                          <LayoutGrid className="h-4 w-4 shrink-0" />
                          <span>{dict.navCategories}</span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <li>
                      <NavigationMenuLink asChild>
                        <Link
                          href={`/${locale}/glossary`}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
                        >
                          <BrainCircuit className="h-4 w-4 shrink-0" />
                          <span>{dict.navGlossary}</span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <li>
                      <NavigationMenuLink asChild>
                        <Link
                          href={`/${locale}/tags`}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
                        >
                          <Tag className="h-4 w-4 shrink-0" />
                          <span>{dict.navTags}</span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={openSearch}
          className="rounded-full border border-border p-1.5 text-muted-foreground transition-colors hover:border-primary hover:bg-muted"
          aria-label={dict.navSearch}
          title={dict.navSearch}
        >
          <Search className="h-4 w-4" />
        </button>
        <ThemeToggle label={dict.navTheme} />
        <LanguageSwitcher locale={locale} />

        {locale === "fa" && (
          <a
            href="https://academy.kavlabs.parhamforati.com"
            className="group relative flex items-center gap-2 overflow-hidden rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:shadow-primary/25 active:scale-[0.97]"
          >
            <GraduationCap className="h-4 w-4 transition-transform group-hover:-rotate-12" />
            <span>ورود به آکادمی</span>
          </a>
        )}
      </div>
    </nav>
  );
}
