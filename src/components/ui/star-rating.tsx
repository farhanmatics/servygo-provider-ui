"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = {
  value: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (next: number) => void;
  className?: string;
  ariaLabel?: string;
};

const SIZE_MAP: Record<NonNullable<Props["size"]>, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

export function StarRating({
  value,
  size = "md",
  interactive,
  onChange,
  className,
  ariaLabel,
}: Props) {
  const [hover, setHover] = React.useState<number | null>(null);
  const display = hover ?? value;
  const klass = SIZE_MAP[size];

  const handleClick = (n: number) => {
    if (!interactive) return;
    onChange?.(n);
  };

  return (
    <div
      role={interactive ? "radiogroup" : "img"}
      aria-label={ariaLabel ?? `Rating: ${value.toFixed(1)} of 5`}
      className={cn("inline-flex items-center gap-0.5", className)}
      onMouseLeave={() => interactive && setHover(null)}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = display >= n - 0.25;
        const half = !filled && display >= n - 0.75;
        return (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            aria-checked={interactive ? value === n : undefined}
            role={interactive ? "radio" : undefined}
            onMouseEnter={() => interactive && setHover(n)}
            onClick={() => handleClick(n)}
            className={cn(
              "relative",
              interactive &&
                "cursor-pointer transition-transform hover:scale-110",
              !interactive && "cursor-default"
            )}
          >
            <Star
              className={cn(
                klass,
                filled
                  ? "fill-gold text-gold"
                  : half
                  ? "fill-gold/50 text-gold"
                  : "fill-transparent text-sand"
              )}
              strokeWidth={1.5}
            />
          </button>
        );
      })}
    </div>
  );
}
