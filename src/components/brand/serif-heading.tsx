import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Level = "h1" | "h2" | "h3" | "h4";

/**
 * Editorial serif heading. Wrap accented words in `<em>` — the component
 * re-styles those as gold italic so section headlines stay on-brand.
 *
 *   <SerifHeading as="h1">
 *     Run your <em>service business</em> with confidence
 *   </SerifHeading>
 */
export function SerifHeading({
  as = "h2",
  className,
  tone = "forest",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & {
  as?: Level;
  tone?: "forest" | "cream" | "ink";
}) {
  const Tag = as;
  const toneClass =
    tone === "cream"
      ? "text-cream"
      : tone === "ink"
      ? "text-ink"
      : "text-forest";
  return (
    <Tag
      className={cn(
        "font-serif font-bold leading-[1.08] tracking-[-0.02em]",
        "[&_em]:text-gold [&_em]:italic [&_em]:font-normal",
        toneClass,
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
