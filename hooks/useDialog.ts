"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Shared modal/dialog behaviour:
 *  - locks body scroll while any dialog is open (reference-counted so
 *    nested/overlapping dialogs don't clobber each other)
 *  - traps Tab focus inside the dialog
 *  - closes on Escape
 *  - restores focus to the element that opened the dialog
 *
 * Returns a ref that must be attached to the dialog container. The container
 * should have `tabIndex={-1}` so it can receive focus as a fallback.
 */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "object",
  "embed",
  "[contenteditable]",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

let scrollLockCount = 0;
let savedBodyOverflow = "";

function lockBodyScroll() {
  if (typeof document === "undefined") return;
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
}

function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
    savedBodyOverflow = "";
  }
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute("disabled") &&
      element.getAttribute("aria-hidden") !== "true" &&
      element.tabIndex !== -1 &&
      element.getClientRects().length > 0,
  );
}

type UseDialogOptions<T extends HTMLElement = HTMLDivElement> = {
  open: boolean;
  onClose: () => void;
  /** Element to focus when the dialog opens (falls back to first focusable). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Return focus to the trigger on close. Defaults to true. */
  restoreFocus?: boolean;
  /** Ref to the dialog container element. */
  dialogRef: RefObject<T | null>;
};

export function useDialog<T extends HTMLElement = HTMLDivElement>({
  open,
  onClose,
  initialFocusRef,
  restoreFocus = true,
  dialogRef,
}: UseDialogOptions<T>) {
  const onCloseRef = useRef(onClose);
  const initialFocusRefRef = useRef(initialFocusRef);
  const restoreFocusRef = useRef(restoreFocus);

  useEffect(() => {
    onCloseRef.current = onClose;
    initialFocusRefRef.current = initialFocusRef;
    restoreFocusRef.current = restoreFocus;
  });

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;

    lockBodyScroll();

    // Wait a frame so the portal has mounted before moving focus.
    const focusFrame = window.requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const target =
        initialFocusRefRef.current?.current ??
        getFocusableElements(container)[0] ??
        container;
      target.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const container = dialogRef.current;
      if (!container) return;

      const focusable = getFocusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const focusInside = !!active && container.contains(active);

      if (event.shiftKey) {
        if (!focusInside || active === first || active === container) {
          event.preventDefault();
          last.focus();
        }
      } else if (!focusInside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown, true);
      unlockBodyScroll();
      if (
        restoreFocusRef.current &&
        previouslyFocused &&
        typeof previouslyFocused.focus === "function" &&
        document.contains(previouslyFocused)
      ) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
    // Only re-run when `open` changes — callbacks/refs are tracked via refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}
