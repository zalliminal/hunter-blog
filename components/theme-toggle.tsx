"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

type ThemeToggleProps = {
  compact?: boolean;
  label?: string;
};

export function ThemeToggle({ compact, label }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const ariaLabel = label ?? "Toggle theme";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      disabled={!mounted}
      className={`relative inline-flex items-center justify-center rounded-full border border-border text-xs text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 hover:border-primary hover:bg-muted active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70 ${
        compact ? "h-7 w-7" : "h-8 w-8"
      }`}
      aria-label={ariaLabel}
      title={ariaLabel}
      aria-pressed={mounted ? isDark : undefined}
    >
      {mounted ? (
        <>
          <Sun
            className={`absolute h-3.5 w-3.5 transition-all duration-200 ease-out ${
              isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
            }`}
            aria-hidden="true"
          />
          <Moon
            className={`absolute h-3.5 w-3.5 transition-all duration-200 ease-out ${
              isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
            }`}
            aria-hidden="true"
          />
        </>
      ) : (
        <span className="block h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
