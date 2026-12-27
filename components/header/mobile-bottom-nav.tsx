"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Home,
  BookOpen,
  Heart,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import type { Locale, NavDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type MobileLink = {
  href: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
};

export function MobileBottomNav({
  locale,
  dict,
}: {
  locale: Locale;
  dict: NavDictionary;
}) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 0) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY.current + 10) {
        setVisible(false);
      } else if (currentScrollY < lastScrollY.current - 10) {
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links: MobileLink[] = [
    { href: `/${locale}/`, icon: Home, label: dict.navHome },
    { href: `/${locale}/blog`, icon: BookOpen, label: dict.navBlog },
    { href: `/${locale}/support`, icon: Heart, label: dict.navSupport },
    ...(locale === "fa"
      ? [
          {
            href: "https://academy.kavlabs.parhamforati.com",
            icon: GraduationCap,
            label: "آکادمی",
            external: true,
          },
        ]
      : []),
  ];

  const isHomeActive = () => {
    const homeBase = `/${locale}`;
    return pathname === homeBase || pathname === `${homeBase}/`;
  };

  return (
    <nav
      aria-label={locale === "fa" ? "ناوبری موبایل" : "Mobile navigation"}
      className={cn(
        "fixed bottom-5 left-1/2 z-50 -translate-x-1/2 transition-all duration-200 ease-out motion-reduce:transition-none md:hidden",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0",
      )}
    >
      <div
        className="grid rounded-2xl border border-border bg-card/90 p-1.5 text-card-foreground shadow-lg backdrop-blur-lg"
        style={{
          // Leave 3.5rem on each side for the back-to-top and TOC buttons so
          // all three can share the same bottom row, even on 320px screens.
          width: `min(calc(100vw - 7rem), ${links.length * 60 + 12}px)`,
          gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))`,
        }}
      >
        {links.map((link) => {
          const isActive = link.external
            ? false
            : link.href === `/${locale}/`
              ? isHomeActive()
              : pathname?.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <link.icon className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="whitespace-nowrap text-[10px] leading-none">{link.label}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-xl bg-primary"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
