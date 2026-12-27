// app/[locale]/not-found.tsx
// In-layout 404 boundary for notFound() calls inside the [locale] segment.
import type { Metadata } from "next";
import { LocaleNotFoundClient } from "@/components/locale-not-found";

export const metadata: Metadata = {
  title: "404",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LocaleNotFound() {
  return <LocaleNotFoundClient />;
}
