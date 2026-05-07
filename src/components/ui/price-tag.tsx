import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  amount: number;
  currency?: string;
  prefix?: string;
  size?: "sm" | "md" | "lg" | "xl";
  suffix?: string;
  className?: string;
};

const SIZE_MAP: Record<NonNullable<Props["size"]>, string> = {
  sm: "text-[14px]",
  md: "text-[18px]",
  lg: "text-[22px]",
  xl: "text-[28px]",
};

/**
 * Consistent price display used across job cards, earnings, and checkout.
 * `amount === 0` renders a "Quote-based" pill so open-quote jobs still look
 * intentional rather than broken.
 */
export function PriceTag({
  amount,
  currency = "$",
  prefix,
  size = "md",
  suffix,
  className,
}: Props) {
  if (amount === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-pill border border-sand bg-warm px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-mid",
          className
        )}
      >
        Quote-based
      </span>
    );
  }

  return (
    <span className={cn("inline-baseline items-baseline gap-1", className)}>
      {prefix && (
        <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-stone">
          {prefix}
        </span>
      )}
      <span className={cn("font-serif text-forest", SIZE_MAP[size])}>
        {currency}
        {Number.isInteger(amount) ? amount : amount.toFixed(2)}
      </span>
      {suffix && <span className="ml-1 text-[12px] text-stone">{suffix}</span>}
    </span>
  );
}
