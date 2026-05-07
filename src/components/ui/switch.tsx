"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Props = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: React.ReactNode;
  description?: React.ReactNode;
};

/**
 * Pill-style on/off switch. Native checkbox under the hood for keyboard /
 * a11y. Pass label + description to render an explanatory row.
 */
export const Switch = React.forwardRef<HTMLInputElement, Props>(
  ({ className, label, description, id, ...props }, ref) => {
    const reactId = React.useId();
    const inputId = id ?? reactId;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group flex cursor-pointer items-start justify-between gap-4",
          props.disabled && "cursor-not-allowed opacity-60",
          className
        )}
      >
        {(label || description) && (
          <span className="min-w-0 flex-1">
            {label && (
              <span className="block text-[14px] font-medium text-forest">
                {label}
              </span>
            )}
            {description && (
              <span className="mt-0.5 block text-[12px] leading-[1.5] text-stone">
                {description}
              </span>
            )}
          </span>
        )}
        <span className="relative inline-flex flex-none">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            role="switch"
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden
            className={cn(
              "h-6 w-11 rounded-full bg-sand transition-colors",
              "peer-checked:bg-forest",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-gold peer-focus-visible:outline-offset-2"
            )}
          />
          <span
            aria-hidden
            className={cn(
              "absolute left-0.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-cream shadow-md transition-transform",
              "peer-checked:translate-x-5"
            )}
          />
        </span>
      </label>
    );
  }
);
Switch.displayName = "Switch";
