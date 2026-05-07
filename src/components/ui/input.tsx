import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** Set to true to paint an error-state border regardless of `:invalid`. */
  invalid?: boolean;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || props["aria-invalid"]}
        className={cn(
          "flex h-12 w-full rounded-md border bg-cream px-4 py-2 text-[15px] text-forest",
          "placeholder:text-stone/70",
          "transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "hover:border-stone/70",
          "focus:outline-none focus:border-gold focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-60",
          invalid ? "border-danger" : "border-sand",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
