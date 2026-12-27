"use client";

import { usePathname } from "next/navigation";
import NotFoundClient from "@/components/not-found-client";
import { getLocaleFromPathname } from "@/lib/i18n";

/**
 * In-layout 404 UI. App Router's not-found boundary does not receive route
 * params, so the active locale is derived from the current pathname.
 */
export function LocaleNotFoundClient() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);

  return (
    <div
      data-locale={locale}
      className="flex flex-col bg-background text-foreground"
    >
      <NotFoundClient locale={locale} />
    </div>
  );
}
