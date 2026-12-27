"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// ─── tunables ────────────────────────────────────────────────────────────────
const FAKE_PROGRESS_INTERVAL_MS = 200; // how often we nudge the bar forward
const FAKE_PROGRESS_INCREMENT = 0.015; // how much to nudge each tick (slows down near 90%)
const COMPLETE_DELAY_MS = 300; // how long to show 100% before hiding

// ─── hook: watches route changes ─────────────────────────────────────────────
function useNavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState<number | null>(null); // null = hidden
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevRoute = useRef(`${pathname}?${searchParams}`);

  const clearTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
  };

  // Start the fake progress ticker
  const start = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    setProgress(0.08); // jump to 8% immediately so the bar is visible at once

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev === null) return null;
        // Ease toward 90% — the closer we get, the slower it moves
        const remaining = 0.9 - prev;
        return prev + remaining * FAKE_PROGRESS_INCREMENT;
      });
    }, FAKE_PROGRESS_INTERVAL_MS);
  };

  // Complete: snap to 100%, then hide after a short delay
  const complete = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setProgress(1);
    if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
    completeTimerRef.current = setTimeout(() => {
      completeTimerRef.current = null;
      setProgress(null);
    }, COMPLETE_DELAY_MS);
  };

  // Fire "complete" whenever the actual route changes
  useEffect(() => {
    const current = `${pathname}?${searchParams}`;
    if (current !== prevRoute.current) {
      prevRoute.current = current;
      complete();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  // Listen for link clicks to fire "start"
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href") ?? "";
      // Only intercept same-origin, non-hash, non-external links
      const isInternal =
        href.startsWith("/") ||
        href.startsWith(window.location.origin);
      const isHash = href.startsWith("#");
      const hasTarget = anchor.target === "_blank";

      if (isInternal && !isHash && !hasTarget && !e.metaKey && !e.ctrlKey) {
        start();
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  // Cleanup on unmount
  useEffect(() => () => clearTimers(), []);

  return progress;
}

// ─── component ───────────────────────────────────────────────────────────────
export function NavigationProgress() {
  const progress = useNavigationProgress();
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // When user prefers reduced motion, skip the animation entirely
  if (prefersReduced || progress === null) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        height: "2px",
        pointerEvents: "none",
      }}
    >
      {/* Track — subtle background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--primary)",
          opacity: 0.12,
        }}
      />

      {/* Filled bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: "100%",
          width: `${progress * 100}%`,
          background: "var(--primary)",
          borderRadius: "0 2px 2px 0",
          transition: `width ${
            progress === 1 ? 200 : FAKE_PROGRESS_INTERVAL_MS
          }ms ${progress === 1 ? "cubic-bezier(0.22, 1, 0.36, 1)" : "linear"}`,
        }}
      >
        {/* Glowing tip */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: "60px",
            height: "4px",
            background:
              "radial-gradient(ellipse at right, var(--primary), transparent)",
            opacity: 0.8,
            filter: "blur(2px)",
          }}
        />
      </div>
    </div>
  );
}
