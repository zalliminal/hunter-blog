"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Menu,
  Search,
  X,
  Tag,
  LayoutGrid,
  Home,
  BookOpen,
  BrainCircuit,
  GraduationCap,
  Heart,
} from "lucide-react";
import type { Locale, NavDictionary } from "@/lib/i18n";
import { getDirection } from "@/lib/i18n";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { useSearch } from "./search-provider";
import { useDialog } from "@/hooks/useDialog";

/**
 * Mobile header action cluster: search trigger, theme toggle, language
 * switcher, and the menu trigger + its portal dialog.
 */
export function MobileHeaderActions({
  locale,
  dict,
}: {
  locale: Locale;
  dict: NavDictionary;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { openSearch } = useSearch();
  const isFa = locale === "fa";

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={openSearch}
          className="rounded-full border border-border p-1.5 text-muted-foreground transition-colors hover:border-primary hover:bg-muted"
          aria-label={dict.navSearch}
          title={dict.navSearch}
        >
          <Search className="h-4 w-4" />
        </button>
        <ThemeToggle compact label={dict.navTheme} />
        <LanguageSwitcher locale={locale} compact />
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="rounded-full border border-border p-1.5 text-muted-foreground transition-colors hover:border-primary hover:bg-muted active:scale-90"
          aria-label={isFa ? "باز کردن منو" : "Open navigation menu"}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      <MobileMenu
        locale={locale}
        dict={dict}
        open={menuOpen}
        onOpenChange={setMenuOpen}
      />
    </>
  );
}

function MobileMenu({
  locale,
  dict,
  open,
  onOpenChange,
}: {
  locale: Locale;
  dict: NavDictionary;
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isFa = locale === "fa";
  const dir = getDirection(locale);

  useDialog<HTMLDivElement>({
    open,
    onClose: () => onOpenChange(false),
    dialogRef,
  });

  // Close the menu after navigating to another route.
  useEffect(() => {
    onOpenChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!open || typeof document === "undefined") return null;

  const close = () => onOpenChange(false);

  return createPortal(
    <>
      <div
        className="dialog-backdrop fixed inset-0 z-50 bg-background/20 backdrop-blur-sm"
        onClick={close}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={isFa ? "منوی ناوبری" : "Navigation menu"}
        tabIndex={-1}
        dir={dir}
        className={`dialog-panel fixed left-4 right-4 top-16 z-50 mx-auto max-h-[calc(100dvh-5rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background/95 p-6 shadow-2xl outline-none backdrop-blur-2xl ${isFa ? "font-farsi" : ""}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold uppercase tracking-[0.2em]">
            KavLabs
          </span>
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-border p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={isFa ? "بستن منو" : "Close navigation menu"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav
          className="mt-6 flex flex-col gap-2 text-sm"
          aria-label={isFa ? "پیوندهای اصلی" : "Primary links"}
        >
          <MobileMenuItem href={`/${locale}/`} icon={<Home className="h-4 w-4" />} label={dict.navHome} onClick={close} />
          <MobileMenuItem href={`/${locale}/blog`} icon={<BookOpen className="h-4 w-4" />} label={dict.navBlog} onClick={close} />
          <MobileMenuItem href={`/${locale}/support`} icon={<Heart className="h-4 w-4" />} label={dict.navSupport} onClick={close} />
          <MobileMenuItem href={`/${locale}/categories`} icon={<LayoutGrid className="h-4 w-4" />} label={dict.navCategories} onClick={close} />
          <MobileMenuItem href={`/${locale}/glossary`} icon={<BrainCircuit className="h-4 w-4" />} label={dict.navGlossary} onClick={close} />
          <MobileMenuItem href={`/${locale}/tags`} icon={<Tag className="h-4 w-4" />} label={dict.navTags} onClick={close} />
          <MobileMenuItem href={`/${locale}/search`} icon={<Search className="h-4 w-4" />} label={dict.navAdvancedSearch} onClick={close} />

          {isFa && (
            <div className="mt-4 border-t border-border pt-4">
              <a
                href="https://academy.kavlabs.parhamforati.com"
                onClick={close}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-95"
              >
                <GraduationCap className="h-5 w-5" />
                ورود به آکادمی
              </a>
            </div>
          )}
        </nav>
      </div>
    </>,
    document.body,
  );
}

function MobileMenuItem({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3 text-foreground transition-all hover:bg-primary/10 hover:text-primary active:scale-[0.98]"
    >
      {icon}
      {label}
    </Link>
  );
}
