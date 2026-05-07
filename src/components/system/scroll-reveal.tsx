"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  children: React.ReactNode;
  /** Stagger delay (ms) when multiple reveals are on a page. */
  delay?: number;
  /** Viewport ratio at which to fire (0 – 1, default 0.1). */
  threshold?: number;
  /** Tag to render. Defaults to `div`. */
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
};

/**
 * Fades + lifts content into view the first time it crosses the viewport.
 * Uses IntersectionObserver (no dependency) and respects
 * `prefers-reduced-motion` — on reduced-motion devices the content simply
 * renders visible without any transform.
 *
 * Primary use: long marketing-style pages (legal, about, help FAQ) where
 * the editorial pacing benefits from each section "landing" in turn.
 */
export function ScrollReveal({
  children,
  delay = 0,
  threshold = 0.1,
  as = "div",
  className,
}: Props) {
  const ref = React.useRef<HTMLElement | null>(null);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Skip the observer entirely when the user prefers reduced motion or
    // IntersectionObserver isn't available (older WebViews, test runners).
    // We mark the block as shown on the next frame so content never stays
    // hidden, while keeping the lint rule happy (no synchronous setState
    // in an effect body).
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const Tag = as as React.ElementType;
  return (
    <Tag
      ref={ref as React.Ref<HTMLElement>}
      data-reveal={shown ? "in" : "pending"}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        "motion-safe:transition-[opacity,transform] motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
        "data-[reveal=pending]:motion-safe:translate-y-6 data-[reveal=pending]:motion-safe:opacity-0",
        "data-[reveal=in]:translate-y-0 data-[reveal=in]:opacity-100",
        className
      )}
    >
      {children}
    </Tag>
  );
}
