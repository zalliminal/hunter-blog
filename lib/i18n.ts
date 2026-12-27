export const LOCALES = ["en", "fa"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fa";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/**
 * Extracts the locale from the first path segment (e.g. "/en/blog/x" -> "en").
 * Falls back to the default locale when the segment isn't a supported locale.
 */
export function getLocaleFromPathname(
  pathname: string | null | undefined,
): Locale {
  const segment = pathname?.split(/[?#]/)[0].split("/").find(Boolean);
  return isLocale(segment) ? segment : DEFAULT_LOCALE;
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "fa" ? "rtl" : "ltr";
}

export type NavDictionary = {
  brandName: string;
  siteTagline: string;
  siteDescription: string;
  keywords: string[];
  homeIntroTitle: string;
  homeIntroSubtitle: string;
  homeIntroSubtitleFa: string;
  navBlog: string;
  navTags: string;
  navHome: string;
  navSearch: string;
  navTheme: string;
  navLanguage: string;
  navMore: string;
  navCategories: string;
  navAdvancedSearch: string;
  navGlossary: string;
  navSupport: string;
  navLearningPath: string;
  // Add descriptions for navigation items
  tagsDescription: string;
  categoriesDescription: string;
  advancedSearchDescription: string;
  glossaryDescription: string;
  latestPosts: string;
  viewAllPosts: string;
  blogIndexTitle: string;
  blogIndexDescription: string;
};

export type Dictionaries = {
  nav: NavDictionary;
};

const en: Dictionaries = {
  nav: {
    brandName: "KavLabs",
    siteTagline: "security research notes",
    siteDescription:
      "KavLabs security research team. Real-world writeups, notes and ideas in English and Farsi.",
    keywords: [
      "KavLabs",
      "bug bounty",
      "security research",
      "writeups",
      "penetration testing",
      "ethical hacking",
      "CTF",
      "web security",
    ],
    homeIntroTitle: "Bug bounty notes & real-world security writeups.",
    homeIntroSubtitle:
      "Minimal, practical logs from hunting, breaking and hardening systems.",
    homeIntroSubtitleFa:
      "یادداشت‌های روزانهٔ باگ باونتی و رِسِرچ امنیتی؛ کوتاه، قابل اجرا، بدون حاشیه.",
    navBlog: "Blog",
    navTags: "Tags",
    navHome: "Home",
    navSearch: "Search",
    navTheme: "Theme",
    navLanguage: "Language",
    navMore: "More",
    navCategories: "Categories",
    navAdvancedSearch: "Advanced Search",
    navGlossary: "Anatomy of Security",
    navSupport: "Support",
    navLearningPath: "Learning Paths",
    tagsDescription: "Browse content by tags and topics",
    categoriesDescription: "Explore posts organized by categories",
    advancedSearchDescription: "Search with advanced filters and options",
    glossaryDescription: "Security terms and concepts explained",
    latestPosts: "Latest posts",
    viewAllPosts: "View all posts",
    blogIndexTitle: "All posts",
    blogIndexDescription:
      "Deep dives, quick notes and writeups from the field.",
  },
};

const fa: Dictionaries = {
  nav: {
    brandName: "کاولبز",
    siteTagline: "یادداشت‌های تحقیقاتی امنیت",
    siteDescription:
      "تیم تحقیقات امنیتی کاولبز. رایت‌آپ‌های واقعی، یادداشت‌ها و ایده‌ها به فارسی و انگلیسی.",
    keywords: [
      "کاولبز",
      "باگ باونتی",
      "تحقیقات امنیتی",
      "رایت‌آپ",
      "تست نفوذ",
      "هک اخلاقی",
      "CTF",
      "امنیت وب",
    ],
    homeIntroTitle: "یادداشت‌ها و رایت‌آپ‌های یک باگ باونتی هانتر.",
    homeIntroSubtitle:
      "مینیمال، کاربردی، فقط چیزهایی که در مسیر هک و دفاع واقعاً به درد می‌خورند.",
    homeIntroSubtitleFa:
      "Minimal notes and writeups from real bug bounty and security research.",
    navBlog: "بلاگ",
    navTags: "تگ‌ها",
    navHome: "خانه",
    navSearch: "جستجو",
    navTheme: "تم",
    navLanguage: "زبان",
    navMore: "بیشتر",
    navCategories: "دسته‌بندی‌ها",
    navAdvancedSearch: "جستجوی پیشرفته",
    navGlossary: "آناتومی امنیت",
    navSupport: "حمایت",
    navLearningPath: "مسیر های یادگیری",
    tagsDescription: "مرور محتوا بر اساس تگ‌ها و موضوعات",
    categoriesDescription: "کاوش پست‌های سازمان‌یافته بر اساس دسته‌بندی‌ها",
    advancedSearchDescription: "جستجو با فیلترها و گزینه‌های پیشرفته",
    glossaryDescription: "اصطلاحات و مفاهیم امنیتی به زبان ساده",
    latestPosts: "آخرین پست‌ها",
    viewAllPosts: "نمایش همهٔ پست‌ها",
    blogIndexTitle: "همهٔ پست‌ها",
    blogIndexDescription:
      "رایت‌آپ‌ها، یادداشت‌های کوتاه و نکته‌های دنیای واقعی امنیت.",
  },
};

export async function getDictionary(locale: Locale): Promise<Dictionaries> {
  return locale === "fa" ? fa : en;
}