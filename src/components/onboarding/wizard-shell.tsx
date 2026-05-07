"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, CircleDot, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Card } from "@/components/ui/card";
import { useRegistration } from "@/lib/onboarding/registration-provider";
import { currentStepIndex } from "@/lib/onboarding/steps";

/**
 * Shared wizard chrome used by both Individual (2.B) and Organization
 * (2.C) onboarding branches. The page itself only has to render its
 * step body — header, stepper, readiness rail, and step-to-step nav
 * are all handled here.
 */

type Props = {
  /**
   * Per-branch intro copy. Defaults to generic copy if omitted.
   */
  intro?: {
    eyebrow: string;
    title: React.ReactNode;
    description?: React.ReactNode;
  };
  children: React.ReactNode;
};

export function WizardShell({ intro, children }: Props) {
  const { branch, steps, draft, readiness } = useRegistration();
  const pathname = usePathname() ?? "";
  const index = currentStepIndex(branch, pathname);

  const eyebrow =
    intro?.eyebrow ??
    (branch === "individual"
      ? "Individual provider · Setup"
      : "Organization provider · Setup");

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Eyebrow>{eyebrow}</Eyebrow>
        {intro?.title ? (
          <SerifHeading as="h1" className="text-[clamp(2rem,3.5vw,2.75rem)]">
            {intro.title}
          </SerifHeading>
        ) : (
          <SerifHeading as="h1" className="text-[clamp(2rem,3.5vw,2.75rem)]">
            Let&apos;s get you{" "}
            <em className="text-gold italic">onboarded</em>.
          </SerifHeading>
        )}
        {intro?.description && (
          <p className="max-w-prose text-[14.5px] leading-[1.65] text-stone">
            {intro.description}
          </p>
        )}
      </header>

      {/* Vertical stepper tucked beside the form. On mobile, the row
          collapses and the stepper slides above the content. */}
      <div className="flex flex-col-reverse gap-6 lg:grid lg:grid-cols-[1fr,260px] lg:items-start">
        <div className="flex flex-col gap-6">{children}</div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                Readiness
              </span>
              <span className="text-[18px] font-semibold text-forest">
                {readiness}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-warm">
              <div
                className="h-full bg-gold transition-[width] duration-500 ease-out"
                style={{ width: `${readiness}%` }}
              />
            </div>
            <p className="text-[11.5px] leading-[1.55] text-stone">
              Required steps unlock the review page. Optional steps bump
              your score and speed up admin verification.
            </p>
          </Card>

          <ol className="flex flex-col gap-2">
            {steps.map((step, i) => {
              const done = step.complete(draft);
              const state =
                done || i < index
                  ? "done"
                  : i === index
                  ? "current"
                  : "todo";
              return (
                <li key={step.id}>
                  <Link
                    href={step.href}
                    className={cn(
                      "group flex items-start gap-3 rounded-xl border p-3 transition-all",
                      state === "current"
                        ? "border-gold/60 bg-cream shadow-[0_2px_10px_rgba(200,164,74,0.12)]"
                        : "border-sand/60 bg-cream/60 hover:border-mid"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full text-[11px] font-semibold",
                        state === "done" && "bg-forest text-cream",
                        state === "current" &&
                          "bg-cream text-forest ring-2 ring-gold ring-offset-2 ring-offset-cream",
                        state === "todo" && "bg-warm text-stone"
                      )}
                    >
                      {state === "done" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : state === "current" ? (
                        <CircleDot className="h-3.5 w-3.5 text-gold" />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block text-[12.5px] font-semibold",
                          state === "todo" ? "text-stone" : "text-forest"
                        )}
                      >
                        {step.label}
                        {!step.required && (
                          <span className="ml-1.5 text-[10.5px] font-medium text-mid">
                            · optional
                          </span>
                        )}
                      </span>
                      <span className="block text-[11.5px] leading-[1.5] text-stone">
                        {step.description}
                      </span>
                    </span>
                    {state === "current" && (
                      <ArrowRight className="mt-1.5 h-3.5 w-3.5 flex-none text-gold transition-transform group-hover:translate-x-0.5" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
