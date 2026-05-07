"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Job, JobStatus } from "@/lib/mock/types";
import {
  EXECUTION_STEPS,
  executionStepIndex,
  isTrackingActive,
} from "@/lib/mock/jobs";

/**
 * Sticky state-machine strip shown at the top of `/jobs/[id]/track`. Renders
 * the six-step execution flow (scheduled → enroute → arrived → inProgress →
 * awaiting confirm → completed) with the current step highlighted and prior
 * steps shown as completed.
 *
 * FR-5.1 (state machine) + FR-7.1 / FR-7.11 (location tracking visibility).
 */
export function JobStateMachineBar({ job }: { job: Job }) {
  const currentIdx = Math.max(0, executionStepIndex(job.status));
  const isCancelled = job.status === "cancelled" || job.status === "disputed";
  const tracking = isTrackingActive(job.status);

  return (
    <section
      aria-label="Job execution progress"
      className="sticky top-[70px] z-20 -mx-4 border-b border-sand/60 bg-cream/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
          Job progress
        </p>
        {isCancelled ? (
          <span className="rounded-pill border border-danger/40 bg-danger/10 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-danger">
            Cancelled
          </span>
        ) : tracking ? (
          <span className="flex items-center gap-1.5 rounded-pill border border-leaf/40 bg-leaf/10 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#2f5c12]">
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full bg-leaf motion-safe:animate-[pulseDot_1.6s_ease-in-out_infinite]"
            />
            Location shared
          </span>
        ) : (
          <span className="rounded-pill border border-sand bg-cream px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-stone">
            Location off
          </span>
        )}
      </div>

      <ol className="mt-3 flex items-start gap-1 overflow-x-auto pb-1">
        {EXECUTION_STEPS.map((step, idx) => {
          const state = stateOf(idx, currentIdx, isCancelled, job.status);
          const isLast = idx === EXECUTION_STEPS.length - 1;
          return (
            <React.Fragment key={step.id}>
              <li className="flex min-w-[120px] flex-1 flex-col items-start gap-1.5">
                <div className="flex w-full items-center gap-2">
                  <span
                    aria-hidden
                    className={cn(
                      "grid h-7 w-7 flex-none place-items-center rounded-full border text-[11.5px] font-semibold transition-colors",
                      state === "done" &&
                        "border-forest bg-forest text-cream",
                      state === "current" &&
                        "border-gold bg-gold text-ink shadow-[0_0_0_4px_rgba(200,164,74,0.18)]",
                      state === "paused" &&
                        "border-warning bg-warning/25 text-[#7a5a00]",
                      state === "pending" &&
                        "border-sand bg-cream text-stone"
                    )}
                  >
                    {state === "done" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  {!isLast ? (
                    <span
                      aria-hidden
                      className={cn(
                        "h-[2px] flex-1 rounded-full transition-colors",
                        state === "done" ? "bg-forest" : "bg-sand/80"
                      )}
                    />
                  ) : null}
                </div>
                <div className="pr-2 pb-0.5">
                  <p
                    className={cn(
                      "text-[12.5px] font-semibold leading-tight",
                      state === "pending" ? "text-stone" : "text-forest"
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="mt-0.5 hidden text-[11px] leading-snug text-stone md:block">
                    {step.description}
                  </p>
                </div>
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </section>
  );
}

function stateOf(
  idx: number,
  currentIdx: number,
  cancelled: boolean,
  status: JobStatus
): "done" | "current" | "paused" | "pending" {
  if (cancelled) return idx <= currentIdx ? "done" : "pending";
  if (idx < currentIdx) return "done";
  if (idx === currentIdx) return status === "paused" ? "paused" : "current";
  return "pending";
}
