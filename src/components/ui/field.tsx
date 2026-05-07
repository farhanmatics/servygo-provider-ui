import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { Label } from "./label";

type Props = {
  label?: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
  /** Renders the label inline-flex (used by toggle / switch rows). */
  inline?: boolean;
};

/**
 * Universal form-field wrapper. Pairs a label with optional helper / error
 * text and a slot for the control. Use everywhere in wizards so spacing,
 * typography, and a11y stay consistent.
 */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
  inline,
}: Props) {
  return (
    <div className={cn(inline ? "" : "space-y-1.5", className)}>
      {label && (
        <Label
          htmlFor={htmlFor}
          className={cn(inline && "mb-0", "flex items-center gap-1")}
        >
          {label}
          {required && (
            <span aria-hidden className="text-gold">
              *
            </span>
          )}
        </Label>
      )}
      {children}
      {error ? (
        <p className="text-[12px] text-danger">{error}</p>
      ) : hint ? (
        <p className="text-[12px] text-stone">{hint}</p>
      ) : null}
    </div>
  );
}
