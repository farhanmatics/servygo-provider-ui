"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type RadioOption<TValue extends string = string> = {
  value: TValue;
  label: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Optional badge / aside content displayed at the right of the row. */
  trailing?: React.ReactNode;
};

type Props<TValue extends string> = {
  name: string;
  options: RadioOption<TValue>[];
  value: TValue;
  onChange: (next: TValue) => void;
  layout?: "stack" | "grid";
  className?: string;
  ariaLabel?: string;
};

/**
 * Card-row radio group. Each option is a tap-target with optional icon +
 * description. Used for persona pick, pricing mode, payout method, etc.
 */
export function RadioGroup<TValue extends string>({
  name,
  options,
  value,
  onChange,
  layout = "stack",
  className,
  ariaLabel,
}: Props<TValue>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        layout === "grid"
          ? "grid gap-3 sm:grid-cols-2"
          : "flex flex-col gap-2.5",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <label
            key={opt.value}
            className={cn(
              "group flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 transition-all",
              active
                ? "border-forest bg-warm/60 shadow-[0_4px_14px_rgba(12,21,9,0.08)]"
                : "border-sand bg-cream hover:border-mid",
              opt.disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={active}
              disabled={opt.disabled}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.icon && (
              <span
                className={cn(
                  "grid h-10 w-10 flex-none place-items-center rounded-lg transition-colors",
                  active ? "bg-forest text-cream" : "bg-warm text-mid"
                )}
              >
                {opt.icon}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold text-forest">
                {opt.label}
              </span>
              {opt.description && (
                <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-stone">
                  {opt.description}
                </span>
              )}
            </span>
            {opt.trailing}
            <span
              aria-hidden
              className={cn(
                "grid h-5 w-5 flex-none place-items-center rounded-full border-2 transition-all",
                active
                  ? "border-forest bg-cream"
                  : "border-sand bg-cream group-hover:border-mid"
              )}
            >
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-transform",
                  active ? "scale-100 bg-forest" : "scale-0 bg-transparent"
                )}
              />
            </span>
          </label>
        );
      })}
    </div>
  );
}
