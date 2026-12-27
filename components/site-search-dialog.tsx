"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { Search, X, Loader2, ArrowUpRight, Clock, Hash, FileText } from "lucide-react";
import { useDialog } from "@/hooks/useDialog";

type Result = {
  title: string;
  description: string;
  url: string;
  tags: string[];
  date?: string;
};

type Props = {
  locale: Locale;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SiteSearchDialog({ locale, open, onOpenChange }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const listboxId = useId();
  const getOptionId = (idx: number) => `${listboxId}-option-${idx}`;

  const isRTL = locale === "fa";
  const dir = isRTL ? "rtl" : "ltr";

  const t = {
    dialogLabel: isRTL ? "جستجوی سایت" : "Site search",
    placeholder: isRTL ? "جستجو در پست‌ها…" : "Search posts…",
    submit: isRTL ? "جستجو" : "Search",
    close: isRTL ? "بستن" : "Close",
    clear: isRTL ? "پاک کردن" : "Clear",
    minChars: isRTL ? "حداقل دو کاراکتر بنویس." : "Type at least 2 characters.",
    noMatches: isRTL ? "چیزی پیدا نشد." : "No matches found.",
    noMatchesSub: isRTL ? "سعی کنید کلمات کلیدی دیگری امتحان کنید" : "Try different keywords or check your spelling",
    new: isRTL ? "جدید" : "NEW",
    idleHint: isRTL ? "شروع به تایپ کنید تا در پست‌ها جستجو کنید" : "Start typing to search through posts",
    resultsCount: (n: number) => isRTL ? `${n} نتیجه` : `${n} result${n !== 1 ? "s" : ""}`,
  };

  // Focus trap + Escape + scroll lock + focus restore.
  useDialog<HTMLDivElement>({
    open,
    onClose: () => onOpenChange(false),
    initialFocusRef: inputRef,
    dialogRef,
  });

  // Reset transient state once the dialog closes.
  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setSelectedIndex(-1);
      setLoading(false);
    }
  }, [open]);

  // Search with debounce
  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      setSelectedIndex(-1);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setSelectedIndex(-1);

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(q)}`);
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { results: Result[] };
        if (!cancelled) setResults(data.results);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [query, locale, open]);

  // Arrow / Enter navigation (Escape is handled by useDialog).
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((p) => Math.min(p + 1, results.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((p) => Math.max(p - 1, -1));
          break;
        case "Enter":
          if (selectedIndex >= 0) {
            e.preventDefault();
            const selected = results[selectedIndex];
            if (selected) {
              onOpenChange(false);
              router.push(selected.url);
            }
          }
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, results, selectedIndex, router, onOpenChange]);

  // Scroll selected into view
  useEffect(() => {
    if (!open || selectedIndex < 0) return;
    const option = document.getElementById(getOptionId(selectedIndex));
    option?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, open]);

  const isNew = (dateString?: string) => {
    if (!dateString) return false;
    return (Date.now() - new Date(dateString).getTime()) / 86400000 <= 7;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString(isRTL ? "fa-IR" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onOpenChange(false);
    router.push(`/${locale}/search?q=${encodeURIComponent(query.trim())}`);
  };

  const showEmpty = !loading && results.length === 0 && query.trim().length >= 2;
  const showIdle = query.trim().length < 2;
  const showResults = !loading && results.length > 0;

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className="dialog-backdrop fixed inset-0 z-50 bg-black/60 backdrop-blur-md"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.dialogLabel}
        tabIndex={-1}
        dir={dir}
        // On mobile: full-width with small horizontal padding, positioned higher.
        // On sm+: max-w-2xl centered with more padding.
        className={`dialog-panel fixed inset-x-0 top-[4vh] z-50 mx-auto w-full max-w-2xl px-2 outline-none sm:top-[8vh] sm:px-4 ${isRTL ? "font-farsi" : ""}`}
      >
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl sm:rounded-2xl">

          {/* ── Search bar ─────────────────────────────────────── */}
          <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-1.5 border-b border-border p-1.5 sm:gap-2 sm:p-2">

              {/* Status icon — hidden on very small screens to save space */}
              <div
                className="hidden h-9 w-9 shrink-0 items-center justify-center text-muted-foreground sm:flex sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary sm:h-5 sm:w-5" />
                ) : (
                  <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                )}
              </div>

              {/* Compact status icon on small screens */}
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center text-muted-foreground sm:hidden"
                aria-hidden="true"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </div>

              {/* Input */}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.placeholder}
                dir={dir}
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls={listboxId}
                aria-activedescendant={
                  selectedIndex >= 0 ? getOptionId(selectedIndex) : undefined
                }
                aria-autocomplete="list"
                aria-label={t.placeholder}
                className="h-10 min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/40 sm:h-11 sm:text-base"
              />

              {/* Clear button */}
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setQuery(""); inputRef.current?.focus(); }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={t.clear}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Separator */}
              <div className="h-5 w-px shrink-0 bg-border" aria-hidden="true" />

              {/* Submit button — icon-only on mobile, full label on sm+ */}
              <button
                type="submit"
                disabled={query.trim().length < 2}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 sm:h-9 sm:rounded-xl sm:px-4 sm:text-sm"
                aria-label={t.submit}
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.submit}</span>
              </button>

              {/* Close button */}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-9 sm:rounded-xl"
                aria-label={t.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* ── Results body ───────────────────────────────────── */}
          <div
            id={listboxId}
            role="listbox"
            aria-label={t.dialogLabel}
            ref={listRef}
            // On mobile allow more vertical space; cap on larger screens
            className="max-h-[70vh] overflow-y-auto overscroll-contain sm:max-h-[62vh]"
          >

            {/* Idle state */}
            {showIdle && (
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center sm:py-14">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted/50 sm:h-14 sm:w-14">
                  <Search className="h-5 w-5 text-muted-foreground/40 sm:h-6 sm:w-6" />
                </div>
                <p className="max-w-[200px] text-xs leading-relaxed text-muted-foreground sm:max-w-[220px] sm:text-sm">
                  {t.idleHint}
                </p>
              </div>
            )}

            {/* Loading skeletons */}
            {loading && (
              <div className="space-y-2 p-2 sm:p-3">
                {[1, 0.75, 0.5].map((opacity, i) => (
                  <div
                    key={i}
                    className="flex gap-3 rounded-xl border border-border/50 p-3 sm:p-3.5"
                    style={{ opacity }}
                  >
                    <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-muted sm:h-9 sm:w-9" />
                    <div className="flex-1 space-y-2 py-0.5">
                      <div className="h-3 w-3/5 animate-pulse rounded-md bg-muted sm:h-3.5" />
                      <div className="h-2.5 w-4/5 animate-pulse rounded-md bg-muted/70" />
                      <div className="flex gap-1.5 pt-0.5">
                        <div className="h-2 w-12 animate-pulse rounded-full bg-muted/50" />
                        <div className="h-2 w-16 animate-pulse rounded-full bg-muted/50" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* No results */}
            {showEmpty && (
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center sm:py-14">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted/50 sm:h-14 sm:w-14">
                  <FileText className="h-5 w-5 text-muted-foreground/40 sm:h-6 sm:w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{t.noMatches}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{t.noMatchesSub}</p>
                </div>
                <p className="max-w-[200px] truncate rounded-lg border border-border/60 bg-muted/40 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                  &ldquo;{query}&rdquo;
                </p>
              </div>
            )}

            {/* Results list */}
            {showResults && (
              <div className="space-y-1.5 p-2 sm:space-y-2 sm:p-3">
                {/* Count label */}
                <div className={`flex items-center px-1 pb-1 ${isRTL ? "justify-end" : ""}`}>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 sm:text-[11px]">
                    {t.resultsCount(results.length)}
                  </span>
                </div>

                {results.map((result, idx) => {
                  const isSelected = idx === selectedIndex;
                  const fresh = isNew(result.date);
                  const date = formatDate(result.date);

                  return (
                    <div
                      key={result.url}
                      id={getOptionId(idx)}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <Link
                        href={result.url}
                        onClick={() => onOpenChange(false)}
                        className={`
                          group relative flex items-start gap-2.5 rounded-xl border p-2.5 outline-none transition-all duration-150 sm:gap-3.5 sm:p-3.5
                          ${isSelected
                            ? "border-primary/40 bg-primary/5 shadow-sm shadow-primary/10"
                            : "border-border/60 bg-card hover:border-border hover:bg-muted/40"
                          }
                        `}
                      >
                        {/* Article icon */}
                        <div className={`
                          mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 sm:h-9 sm:w-9
                          ${isSelected
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : "border-border bg-muted/60 text-muted-foreground group-hover:bg-muted"
                          }
                        `}>
                          <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </div>

                        {/* Text content */}
                        <div className={`min-w-0 flex-1 ${isRTL ? "text-right" : ""}`}>

                          {/* Title + NEW badge */}
                          <div className={`flex items-center gap-1.5 sm:gap-2 ${isRTL ? "flex-row-reverse" : ""}`}>
                            <span className={`
                              truncate text-xs font-semibold leading-snug transition-colors duration-150 sm:text-sm
                              ${isSelected ? "text-primary" : "text-foreground"}
                            `}>
                              {result.title}
                            </span>
                            {fresh && (
                              <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-500 ring-1 ring-emerald-500/20">
                                {t.new}
                              </span>
                            )}
                          </div>

                          {/* Description */}
                          {result.description && (
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                              {result.description}
                            </p>
                          )}

                          {/* Tags + date */}
                          <div className={`mt-1.5 flex flex-wrap items-center gap-1 sm:mt-2 sm:gap-1.5 ${isRTL ? "flex-row-reverse" : ""}`}>
                            {result.tags?.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className={`
                                  inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors
                                  ${isSelected
                                    ? "bg-primary/10 text-primary/70"
                                    : "bg-muted text-muted-foreground"
                                  }
                                `}
                              >
                                <Hash className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                                {tag}
                              </span>
                            ))}
                            {date && (
                              <span className={`flex items-center gap-1 text-[10px] text-muted-foreground/50 ${isRTL ? "" : "ml-auto"}`}>
                                <Clock className="h-2.5 w-2.5" />
                                {date}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Arrow */}
                        <div
                          className={`
                            mt-0.5 shrink-0 transition-all duration-150
                            ${isSelected
                              ? "translate-x-0 text-primary opacity-100"
                              : "-translate-x-1 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                            }
                          `}
                          aria-hidden="true"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Footer: kbd hints + counter ────────────────────── */}
          <div className={`
            flex items-center justify-between border-t border-border/50 px-3 py-2 sm:px-4 sm:py-2.5
            ${isRTL ? "flex-row-reverse" : ""}
          `}>
            {/* Hide kbd hints on very small screens, show condensed version on sm */}
            <div className={`hidden items-center gap-3 text-[10px] text-muted-foreground/70 sm:flex ${isRTL ? "flex-row-reverse" : ""}`}>
              {[
                { key: "↑↓", label: isRTL ? "ناوبری" : "navigate" },
                { key: "↵", label: isRTL ? "انتخاب" : "select" },
                { key: "Esc", label: isRTL ? "بستن" : "close" },
              ].map(({ key, label }) => (
                <span key={key} className="flex items-center gap-1">
                  <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[9px]">
                    {key}
                  </kbd>
                  {label}
                </span>
              ))}
            </div>

            {/* Minimal hint on mobile */}
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground/50 sm:hidden">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[9px]">Esc</kbd>
              <span>{isRTL ? "بستن" : "close"}</span>
            </div>

            {results.length > 0 && (
              <span className="tabular-nums text-[10px] font-medium text-muted-foreground/60">
                {selectedIndex >= 0
                  ? `${selectedIndex + 1} / ${results.length}`
                  : results.length}
              </span>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
