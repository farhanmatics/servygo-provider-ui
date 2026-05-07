import * as React from "react";
import { cn } from "@/lib/utils/cn";

/**
 * The recurring 11px / 0.15em uppercase label that sits above every hero and
 * section heading. Brand guide → "Eyebrow Text".
 */
export function Eyebrow({
  className,
  children,
  tone = "mid",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "mid" | "gold" | "cream";
}) {
  const toneClass =
    tone === "gold"
      ? "text-gold"
      : tone === "cream"
      ? "text-cream/80"
      : "text-mid";
  return (
    <span
      className={cn(
        "block text-[11px] font-semibold uppercase tracking-[0.15em]",
        toneClass,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
