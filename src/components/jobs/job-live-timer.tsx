"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Job } from "@/lib/mock/types";
import { workElapsedMs } from "@/lib/mock/jobs";

/**
 * Live on-site work timer (FR-7.4). Ticks every second while the job is
 * `inProgress`; freezes when `paused`. Shows a placeholder state before the
 * work timer has been started so the cockpit doesn't look empty early on.
 */
export function JobLiveTimer({ job }: { job: Job }) {
  const [, force] = React.useReducer((n: number) => n + 1, 0);
  React.useEffect(() => {
    if (job.status !== "inProgress") return;
    const id = window.setInterval(force, 1000);
    return () => window.clearInterval(id);
  }, [job.status]);

  const elapsed = workElapsedMs(job);
  const running = job.status === "inProgress";
  const paused = job.status === "paused";
  const notStarted = !job.workStartedAt;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border p-5",
        running
          ? "border-leaf/40 bg-leaf/5"
          : paused
          ? "border-warning/40 bg-warning/10"
          : "border-sand bg-cream"
      )}
    >
      <div>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
          Work timer
        </p>
        <p
          className={cn(
            "mt-1 font-serif text-3xl leading-none tabular-nums",
            running ? "text-[#2f5c12]" : paused ? "text-[#7a5a00]" : "text-forest"
          )}
        >
          {notStarted ? "— : — : —" : formatHMS(elapsed)}
        </p>
        <p className="mt-2 text-xs text-stone">
          {notStarted
            ? "Starts when you mark yourself in progress."
            : running
            ? "Running. Location shared until completion."
            : paused
            ? "Paused. Resume when you're back at work."
            : "Finished."}
        </p>
      </div>
      <div
        aria-hidden
        className={cn(
          "grid h-12 w-12 flex-none place-items-center rounded-full border",
          running
            ? "border-leaf/50 bg-leaf/20 text-[#2f5c12]"
            : paused
            ? "border-warning/40 bg-warning/25 text-[#7a5a00]"
            : "border-sand bg-warm/60 text-mid"
        )}
      >
        {running || notStarted ? (
          <Play className="h-5 w-5" />
        ) : (
          <Pause className="h-5 w-5" />
        )}
      </div>
    </div>
  );
}

function formatHMS(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
