import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type Step = {
  id: string;
  label: string;
  description?: string;
};

type Props = {
  steps: Step[];
  currentIndex: number;
  className?: string;
  /** Render orientation — horizontal for top-of-wizard, vertical for rails. */
  orientation?: "horizontal" | "vertical";
};

/**
 * Wizard step indicator. Completed steps show a check, the current step is
 * ringed gold, upcoming steps are muted. Keyboard/screen-reader friendly.
 */
export function Stepper({
  steps,
  currentIndex,
  className,
  orientation = "horizontal",
}: Props) {
  return (
    <ol
      className={cn(
        orientation === "horizontal"
          ? "flex flex-wrap items-center gap-3 sm:gap-4"
          : "flex flex-col gap-4",
        className
      )}
    >
      {steps.map((step, i) => {
        const state =
          i < currentIndex ? "done" : i === currentIndex ? "current" : "todo";
        return (
          <li
            key={step.id}
            className={cn(
              "flex items-center gap-3",
              orientation === "horizontal" ? "flex-1 min-w-[140px]" : ""
            )}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span
              aria-hidden
              className={cn(
                "grid h-8 w-8 flex-none place-items-center rounded-full text-[12px] font-semibold transition-all",
                state === "done" && "bg-forest text-cream",
                state === "current" &&
                  "bg-cream text-forest ring-2 ring-gold ring-offset-2 ring-offset-cream",
                state === "todo" && "bg-warm text-stone"
              )}
            >
              {state === "done" ? (
                <Check className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  "text-[12px] font-semibold uppercase tracking-[0.1em]",
                  state === "todo" ? "text-stone" : "text-forest"
                )}
              >
                {step.label}
              </p>
              {step.description && (
                <p className="mt-0.5 truncate text-[11.5px] text-stone">
                  {step.description}
                </p>
              )}
            </div>
            {orientation === "horizontal" && i < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "mx-1 hidden h-px flex-1 sm:block",
                  state === "done" ? "bg-forest/40" : "bg-sand"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
