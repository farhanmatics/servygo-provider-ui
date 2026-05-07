"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  /** Full-bleed mobile sheet vs. centered dialog. */
  variant?: "dialog" | "sheet";
  /** Hide the close button — use when the parent drives dismissal. */
  hideClose?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE: Record<NonNullable<Props["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

/**
 * Portal-based modal. Mobile-first — on small screens it renders as a bottom
 * sheet, on larger screens it centers. Keyboard dismissal + scroll lock are
 * handled; animations respect `prefers-reduced-motion`.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = "dialog",
  hideClose,
  size = "md",
  className,
}: Props) {
  // Portal target isn't available on the server; we only know we're on the
  // client after the first useSyncExternalStore read.
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const panelRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;

    // Remember where focus was so we can restore it when the dialog closes.
    const previouslyFocused =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    // Minimal focus trap: on Tab / Shift+Tab, cycle within the first/last
    // focusable descendants of the dialog so keyboard users can't drift
    // onto the page behind the backdrop.
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onEsc);
    document.addEventListener("keydown", onTab);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Defer autofocus by a tick so animations + portal insertion settle.
    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const firstFocusable = panel.querySelector<HTMLElement>(
        'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'
      );
      (firstFocusable ?? panel).focus();
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onEsc);
      document.removeEventListener("keydown", onTab);
      document.body.style.overflow = prev;
      // Restore focus to the trigger if it's still in the DOM.
      if (
        previouslyFocused &&
        typeof previouslyFocused.focus === "function" &&
        document.contains(previouslyFocused)
      ) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === "string" ? title : undefined}
      className={cn(
        "fixed inset-0 z-[70] flex",
        variant === "sheet"
          ? "items-end justify-center"
          : "items-end justify-center sm:items-center"
      )}
    >
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm motion-safe:animate-[fadeInUp_0.2s_ease-out_both]"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          "relative flex w-full flex-col overflow-hidden bg-cream shadow-[0_32px_80px_rgba(12,21,9,0.24)]",
          "motion-safe:animate-[fadeInUp_0.35s_var(--ease-brand)_both]",
          "focus:outline-none",
          variant === "sheet"
            ? "max-h-[90dvh] rounded-t-3xl"
            : "max-h-[90dvh] rounded-3xl sm:m-6",
          SIZE[size],
          className
        )}
      >
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-sand bg-cream text-mid transition-colors hover:border-mid hover:text-forest"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {(title || description) && (
          <header className="border-b border-sand/60 px-6 pb-4 pt-6 sm:px-8">
            {title && (
              <h2 className="pr-10 font-serif text-2xl text-forest">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 pr-10 text-[13.5px] text-stone">
                {description}
              </p>
            )}
          </header>
        )}
        <div className="overflow-y-auto px-6 py-5 sm:px-8">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-sand/60 bg-warm/40 px-6 py-4 sm:px-8">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );

  return createPortal(node, document.body);
}

// Client-only sentinel for useSyncExternalStore — no server subscription.
function noopSubscribe() {
  return () => {};
}
