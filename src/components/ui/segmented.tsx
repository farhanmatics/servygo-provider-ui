"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Item<TValue extends string> = {
  value: TValue;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
};

type Props<TValue extends string> = {
  items: Item<TValue>[];
  value: TValue;
  onChange: (next: TValue) => void;
  size?: "sm" | "md";
  ariaLabel?: string;
  className?: string;
};

/**
 * Pill-style segmented control. Use for small filters like
 * "Live / Upcoming / Past" or "Day / Week / Month".
 */
export function Segmented<TValue extends string>({
  items,
  value,
  onChange,
  size = "md",
  ariaLabel,
  className,
}: Props<TValue>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center rounded-pill border border-sand bg-warm p-1 text-[13px] font-semibold text-stone",
        size === "sm" && "text-[12px]",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-pill transition-all duration-200",
              size === "sm" ? "px-3 py-1" : "px-4 py-1.5",
              active
                ? "bg-cream text-forest shadow-[0_2px_6px_rgba(12,21,9,0.08)]"
                : "hover:text-forest"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  active ? "bg-mint/60 text-forest" : "bg-sand/60 text-stone"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
