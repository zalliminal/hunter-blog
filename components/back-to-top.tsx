"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function BackToTop({ locale = "en" }: { locale?: Locale }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setIsVisible(window.scrollY > 400);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const label = locale === "fa" ? "بازگشت به بالا" : "Back to top";

  return (
    <button
      type="button"
      onClick={scrollToTop}
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      aria-label={label}
      title={label}
      className={`fixed bottom-7 left-2 z-40 flex h-10 w-10 items-center justify-center rounded-md border border-muted-foreground/30 bg-background/50 text-muted-foreground backdrop-blur-sm transition-all duration-200 hover:border-primary hover:bg-primary/10 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 md:bottom-6 md:left-4 ${
        isVisible
          ? "translate-y-0 opacity-40 hover:opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <ChevronUp className="h-5 w-5 font-mono" strokeWidth={2.5} aria-hidden="true" />
      <span
        className="absolute inset-0 -z-10 rounded-md bg-primary/20 opacity-0 blur-md transition-opacity duration-300 hover:opacity-50"
        aria-hidden="true"
      />
    </button>
  );
}
