"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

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
    <motion.button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      disabled={!mounted}
      className={`inline-flex items-center justify-center rounded-full border border-border text-xs text-muted-foreground transition-colors hover:border-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70 ${
        compact ? "h-7 w-7" : "h-8 w-8"
      }`}
      whileHover={mounted ? { scale: 1.05 } : undefined}
      whileTap={mounted ? { scale: 0.95 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      aria-label={ariaLabel}
      title={ariaLabel}
      aria-pressed={mounted ? isDark : undefined}
    >
      <motion.div
        key={mounted ? (isDark ? "sun" : "moon") : "placeholder"}
        initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 25 }}
      >
        {mounted ? (
          isDark ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )
        ) : (
          <span className="block h-3.5 w-3.5" aria-hidden />
        )}
      </motion.div>
    </motion.button>
  );
}
