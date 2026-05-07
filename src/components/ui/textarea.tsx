import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid || props["aria-invalid"]}
        className={cn(
          "block w-full min-h-[96px] rounded-md border bg-cream px-4 py-3 text-[14px] text-forest",
          "placeholder:text-stone/70",
          "transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "hover:border-stone/70",
          "focus:outline-none focus:border-gold focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-60 resize-y",
          invalid ? "border-danger" : "border-sand",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";
