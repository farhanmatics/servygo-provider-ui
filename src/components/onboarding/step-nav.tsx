"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRegistration } from "@/lib/onboarding/registration-provider";
import { currentStepIndex } from "@/lib/onboarding/steps";

/**
 * Bottom navigation rendered at the end of every onboarding page.
 * Disabled the "Continue" link unless the current step is complete.
 */
export function StepNav({
  /** When provided, overrides the auto-discovered "complete" flag. */
  canAdvance,
  continueLabel,
}: {
  canAdvance?: boolean;
  continueLabel?: string;
}) {
  const { branch, steps, draft } = useRegistration();
  const pathname = usePathname() ?? "";
  const index = currentStepIndex(branch, pathname);
  const step = steps[index];
  const prev = index > 0 ? steps[index - 1] : null;
  const next = index < steps.length - 1 ? steps[index + 1] : null;

  const advance =
    typeof canAdvance === "boolean"
      ? canAdvance
      : step
      ? step.complete(draft)
      : true;

  const isLastBeforeReview = next?.id === "review";

  return (
    <div className="mt-6 flex items-center justify-between border-t border-sand/60 pt-5">
      {prev ? (
        <Button
          asChild
          variant="subtle"
          size="md"
          className="!gap-2"
        >
          <Link href={prev.href}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
      ) : (
        <span />
      )}

      <div className="flex items-center gap-3">
        {advance && (
          <span className="hidden items-center gap-1.5 text-[12.5px] font-semibold text-leaf sm:inline-flex">
            <Check className="h-3.5 w-3.5" /> Saved
          </span>
        )}
        {next ? (
          <Button
            asChild
            variant={isLastBeforeReview ? "forest" : "primary"}
            size="md"
            className="!gap-2"
            disabled={!advance}
          >
            <Link
              href={advance ? next.href : "#"}
              aria-disabled={!advance}
              onClick={(e) => {
                if (!advance) e.preventDefault();
              }}
            >
              {continueLabel ??
                (isLastBeforeReview ? "Review & submit" : "Continue")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
