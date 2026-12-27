import Link from "next/link";
import type { ReactNode } from "react";
import { Rss, Mail, Map, Github, Heart, LogsIcon, FileText, Search } from "lucide-react";
import type { Locale } from "@/lib/i18n";

type SiteFooterProps = {
  locale: Locale;
};

// ── helpers ─────────────────────────────────────────────────────────
const fmt = (n: number, locale: Locale) =>
  locale === "fa" ? n.toLocaleString("fa-IR") : n.toString();

// ── author data ────────────────────────────────────────────────────
const AUTHORS = {
  parham: {
    name: "Parham",
    nameFa: "پرهام",
    github: "https://github.com/parhamf6",
    mail: "mailto:parhamfdev@proton.me",
    hoverClass: "hover:border-amber-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:border-amber-500 dark:hover:text-amber-400 dark:hover:bg-amber-950/40",
    dotClass: "bg-amber-400",
  },
  zal: {
    name: "Zal",
    nameFa: "زال",
    github: "https://github.com/zalliminal",
    mail: "mailto:zalliminal@proton.me",
    hoverClass: "hover:border-green-400 hover:text-green-500 hover:bg-green-50 dark:hover:border-green-500 dark:hover:text-green-400 dark:hover:bg-green-950/40",
    dotClass: "bg-green-400",
  },
} as const;

// ── nav items ──────────────────────────────────────────────────────
const NAV = {
  en: [
    { href: "/en/blog", icon: FileText, label: "Blog" },
    { href: "/en/categories", icon: Map, label: "Categories" },
    { href: "/en/search", icon: Search, label: "Advanced Search" },
    { href: "/en/changelog", icon: LogsIcon, label: "changelog" },
  ],
  fa: [
    { href: "/fa/blog", icon: FileText, label: "نوشته‌ها" },
    { href: "/fa/categories", icon: Map, label: "دسته‌بندی‌ها" },
    { href: "/fa/search", icon: Search, label: "جستجوی پیشرفته" },
    { href: "/fa/changelog", icon: LogsIcon, label: "لاگ تغییرات" },
  ],
} as const;

// ── i18n copy ──────────────────────────────────────────────────────
const COPY = {
  en: {
    tagline: "Notes from exploratory minds, for curious minds",
    rights: "all rights reserved",
    brand: "KavLabs",
    madeWith: "made with love by",
    and: "and",
    rssFeed: "RSS Feed",
    sitemap: "Sitemap",
    github: "GitHub",
    email: "Email",
    authorSection: "Authors",
    navSection: "Navigation",
  },
  fa: {
    tagline: "یادداشت‌هایی از ذهن‌های کاوشگر، برای ذهن‌های کنجکاو",
    rights: "تمام حقوق محفوظ است",
    brand: "KavLabs",
    madeWith: "ساخته‌شده با عشق توسط",
    and: "و",
    rssFeed: "فید RSS",
    sitemap: "نقشه سایت",
    github: "گیت‌هاب",
    email: "ایمیل",
    authorSection: "نویسندگان",
    navSection: "ناوبری",
  },
} as const;

export function SiteFooter({ locale }: SiteFooterProps) {
  const isRTL = locale === "fa";
  const dir = isRTL ? "rtl" : "ltr";
  const year = new Date().getFullYear();

  const navItems = NAV[locale];
  const copy = COPY[locale];

  // ── font classes ───────────────────────────────────────────────
  const monoFont = isRTL ? "font-farsi" : "font-mono";
  const sansFont = isRTL ? "font-farsi" : "font-sans";

  return (
    <footer
      dir={dir}
      className="relative overflow-hidden border-t border-border"
    >
      {/* scanline texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.025] dark:opacity-[0.045]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, currentColor 2px, currentColor 3px)",
          backgroundSize: "100% 4px",
        }}
      />

      {/* top accent line */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
      />

      <div className="relative mx-auto max-w-5xl space-y-8 px-4 pb-28 pt-10 md:px-6 md:pb-10">

        {/* ROW 1 – brand + tagline */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          {/* brand block */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`${monoFont} mr-2 text-base font-semibold uppercase tracking-widest`}>
                {copy.brand}
              </span>
              {/* RSS + Sitemap icon row */}
              <div className="flex items-center gap-2">
                <a
                  href="/rss.xml"
                  aria-label={copy.rssFeed}
                  title={copy.rssFeed}
                  className="group flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-150 hover:border-orange-400/70 hover:bg-orange-50 hover:text-orange-500 dark:hover:border-orange-500/50 dark:hover:bg-orange-950/30 dark:hover:text-orange-400"
                >
                  <Rss className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="/sitemap.xml"
                  aria-label={copy.sitemap}
                  title={copy.sitemap}
                  className="group flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-150 hover:border-primary/60 hover:bg-primary/5 hover:text-primary"
                >
                  <Map className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
            <p className={`${monoFont} max-w-xs text-[11px] leading-relaxed text-muted-foreground`}>
              {copy.tagline}
            </p>
          </div>

          {/* author badges */}
          <div className="flex flex-col items-start gap-3 sm:items-end">
            {/* Author badges row */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Parham GitHub */}
              <AuthorBadge
                href={AUTHORS.parham.github}
                icon={<Github className="h-3 w-3" aria-hidden="true" />}
                label={isRTL ? AUTHORS.parham.nameFa : AUTHORS.parham.name}
                sublabel={copy.github}
                hoverClass={AUTHORS.parham.hoverClass}
                dotClass={AUTHORS.parham.dotClass}
                monoFont={monoFont}
                external
              />
              {/* Parham Mail */}
              <AuthorBadge
                href={AUTHORS.parham.mail}
                icon={<Mail className="h-3 w-3" aria-hidden="true" />}
                label={isRTL ? AUTHORS.parham.nameFa : AUTHORS.parham.name}
                sublabel={copy.email}
                hoverClass={AUTHORS.parham.hoverClass}
                dotClass={AUTHORS.parham.dotClass}
                monoFont={monoFont}
              />
              {/* Zal GitHub */}
              <AuthorBadge
                href={AUTHORS.zal.github}
                icon={<Github className="h-3 w-3" aria-hidden="true" />}
                label={isRTL ? AUTHORS.zal.nameFa : AUTHORS.zal.name}
                sublabel={copy.github}
                hoverClass={AUTHORS.zal.hoverClass}
                dotClass={AUTHORS.zal.dotClass}
                monoFont={monoFont}
                external
              />
              {/* Zal Mail */}
              <AuthorBadge
                href={AUTHORS.zal.mail}
                icon={<Mail className="h-3 w-3" aria-hidden="true" />}
                label={isRTL ? AUTHORS.zal.nameFa : AUTHORS.zal.name}
                sublabel={copy.email}
                hoverClass={AUTHORS.zal.hoverClass}
                dotClass={AUTHORS.zal.dotClass}
                monoFont={monoFont}
              />
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden whitespace-nowrap font-mono text-[10px] tracking-[0.3em] text-muted-foreground/30"
        >
          {"· · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·"}
        </div>

        {/* ROW 2 – nav links */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav
            aria-label={isRTL ? "پیوندهای سایت" : "Site links"}
            className="flex flex-wrap items-center gap-1"
          >
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-md border border-transparent px-2.5 py-1 ${monoFont} text-xs text-muted-foreground transition-all duration-150 hover:border-border hover:bg-muted/50 hover:text-foreground`}
              >
                <Icon className="h-3 w-3" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {/* ROW 3 – copyright + credits */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <p className={`${monoFont} text-[10px] text-muted-foreground/50`}>
            <span className="me-1 text-muted-foreground/30" aria-hidden="true">©</span>
            {fmt(year, locale)} {copy.brand} — {copy.rights}
          </p>

          <p className={`${sansFont} flex items-center gap-1.5 text-[10px] text-muted-foreground`}>
            <Heart className="h-3 w-3 shrink-0 text-red-400/70" aria-hidden="true" />
            <span>
              {copy.madeWith}{" "}
              <a
                href="https://github.com/parhamf6"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-border underline-offset-2 transition-colors hover:text-amber-500"
              >
                {isRTL ? AUTHORS.parham.nameFa : AUTHORS.parham.name}
              </a>
              {" "}{copy.and}{" "}
              <a
                href="https://github.com/zalliminal"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-border underline-offset-2 transition-colors hover:text-green-500"
              >
                {isRTL ? AUTHORS.zal.nameFa : AUTHORS.zal.name}
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ── AuthorBadge sub-component ─────────────────────────────────────
type AuthorBadgeProps = {
  href: string;
  icon: ReactNode;
  label: string;
  sublabel: string;
  hoverClass: string;
  dotClass: string;
  monoFont: string;
  external?: boolean;
};

function AuthorBadge({
  href,
  icon,
  label,
  sublabel,
  hoverClass,
  dotClass,
  monoFont,
  external,
}: AuthorBadgeProps) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={`${label} — ${sublabel}`}
      className={`
        group inline-flex items-center gap-1.5
        rounded-md border border-border
        px-2.5 py-1
        text-muted-foreground
        transition-all duration-150
        ${hoverClass}
      `}
    >
      {/* colored dot indicator for author */}
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-md opacity-60 transition-opacity group-hover:opacity-100 ${dotClass}`}
        aria-hidden="true"
      />
      <span className={`${monoFont} text-[10px] font-medium`}>{label}</span>
      <span className="text-muted-foreground/40 transition-colors group-hover:text-current" aria-hidden="true">·</span>
      {icon}
    </a>
  );
}
