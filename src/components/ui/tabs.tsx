"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Item<TValue extends string> = {
  value: TValue;
  label: React.ReactNode;
  count?: number;
  icon?: React.ReactNode;
};

type Props<TValue extends string> = {
  items: Item<TValue>[];
  value: TValue;
  onChange: (next: TValue) => void;
  ariaLabel?: string;
  className?: string;
};

/**
 * Underline-style page-level tabs. Larger and more formal than `Segmented` —
 * use these as top-of-page filters (e.g. Jobs → Open / Offers / Scheduled /
 * Completed).
 */
export function Tabs<TValue extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: Props<TValue>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-wrap items-end gap-6 border-b border-sand/70",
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
              "relative inline-flex items-center gap-2 pb-3 pt-2 text-[14px] font-semibold transition-colors",
              active ? "text-forest" : "text-stone hover:text-forest"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  active ? "bg-forest/10 text-forest" : "bg-warm text-stone"
                )}
              >
                {item.count}
              </span>
            )}
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-0 -bottom-px h-[2px] origin-center scale-x-0 bg-gold transition-transform duration-200",
                active && "scale-x-100"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
