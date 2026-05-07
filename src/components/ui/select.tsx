import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
};

/**
 * Native `<select>` styled to match Input. Renders a chevron over the
 * default arrow for a clean look across browsers.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, invalid, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          aria-invalid={invalid || props["aria-invalid"]}
          className={cn(
            "flex h-12 w-full appearance-none rounded-md border bg-cream px-4 py-2 pr-10 text-[15px] text-forest",
            "transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "hover:border-stone/70",
            "focus:outline-none focus:border-gold focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-60",
            invalid ? "border-danger" : "border-sand",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mid"
        />
      </div>
    );
  }
);
Select.displayName = "Select";
