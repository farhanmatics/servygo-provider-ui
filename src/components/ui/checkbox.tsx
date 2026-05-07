"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md";
};

/**
 * Custom-styled checkbox built on top of a real `<input type="checkbox">`.
 * Native a11y, custom paint. Pass label + description for a tap-target row.
 */
export const Checkbox = React.forwardRef<HTMLInputElement, Props>(
  (
    {
      className,
      label,
      description,
      size = "md",
      id,
      checked,
      defaultChecked,
      ...props
    },
    ref
  ) => {
    const reactId = React.useId();
    const inputId = id ?? reactId;
    const dim = size === "sm" ? "h-4 w-4" : "h-5 w-5";

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group flex cursor-pointer items-start gap-3",
          props.disabled && "cursor-not-allowed opacity-60",
          className
        )}
      >
        <span className="relative inline-flex flex-none">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            defaultChecked={defaultChecked}
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden
            className={cn(
              "grid place-items-center rounded-md border-2 border-sand bg-cream text-cream transition-all",
              "peer-checked:border-forest peer-checked:bg-forest",
              "peer-checked:[&>svg]:scale-100",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-gold peer-focus-visible:outline-offset-2",
              "group-hover:border-mid",
              dim
            )}
          >
            <Check className="h-3.5 w-3.5 scale-0 stroke-[3] transition-transform" />
          </span>
        </span>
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
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";
