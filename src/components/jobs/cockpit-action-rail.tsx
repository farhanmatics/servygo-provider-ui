"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Flag,
  Navigation2,
  Pause,
  Play,
  Square,
  XOctagon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { Job } from "@/lib/mock/types";
import {
  markArrived,
  markEnroute,
  markInProgress,
  pauseJob,
  resumeJob,
} from "@/lib/mock/jobs";
import { queueAction } from "@/lib/mock/offline-queue";

/**
 * Primary state-transition rail for the live cockpit. Surfaces the next-
 * logical action for the job's current status and routes heavier flows
 * (photos, complete, cancel) into their own pages.
 */
export function CockpitActionRail({ job }: { job: Job }) {
  const router = useRouter();

  function run<T>(
    label: string,
    op: () => T,
    toastOpts: { title: string; description?: string }
  ) {
    const online = typeof navigator === "undefined" ? true : navigator.onLine;
    if (!online) {
      queueAction({ jobId: job.id, label });
      toast({
        tone: "gold",
        title: "Queued for sync",
        description: `${toastOpts.title} will apply once you're back online.`,
      });
      return;
    }
    op();
    toast({ tone: "success", ...toastOpts });
    router.refresh();
  }

  const beforeCount = job.beforePhotos?.length ?? 0;
  const afterCount = job.afterPhotos?.length ?? 0;

  return (
    <Card className="flex flex-col gap-3 p-5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
        Cockpit actions
      </p>

      {job.status === "scheduled" ? (
        <Button
          variant="primary"
          onClick={() =>
            run("mark enroute", () => markEnroute(job.id), {
              title: "You're en route",
              description: "Location sharing is now active.",
            })
          }
        >
          <Navigation2 className="h-4 w-4" />
          Start travel
        </Button>
      ) : null}

      {job.status === "enroute" ? (
        <Button
          variant="primary"
          onClick={() =>
            run("mark arrived", () => markArrived(job.id), {
              title: "Arrived on site",
              description: "Capture before photos and start the work timer.",
            })
          }
        >
          <Flag className="h-4 w-4" />
          I&apos;ve arrived
        </Button>
      ) : null}

      {job.status === "arrived" ? (
        <>
          <Button asChild variant="outline">
            <Link href={`/jobs/${job.id}/photos/before`}>
              <Circle className="h-4 w-4" />
              Capture before photos · {beforeCount}
            </Link>
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              run("mark in progress", () => markInProgress(job.id), {
                title: "Work timer started",
                description: "Remember to grab before photos if you haven't.",
              })
            }
            disabled={beforeCount < 2}
          >
            <Play className="h-4 w-4" />
            Start work
          </Button>
          {beforeCount < 2 ? (
            <p className="text-[11px] leading-relaxed text-stone">
              At least 2 before photos required before starting (FR-7.5).
            </p>
          ) : null}
        </>
      ) : null}

      {job.status === "inProgress" ? (
        <>
          <Button asChild variant="outline">
            <Link href={`/jobs/${job.id}/photos/after`}>
              <Circle className="h-4 w-4" />
              After photos · {afterCount}
            </Link>
          </Button>
          <Button
            variant="subtle"
            onClick={() =>
              run("pause job", () => pauseJob(job.id), {
                title: "Timer paused",
                description: "Resume when you're back on task.",
              })
            }
          >
            <Pause className="h-4 w-4" />
            Pause
          </Button>
          <Button
            asChild
            variant="primary"
            className={afterCount >= 2 ? "" : "pointer-events-none opacity-60"}
            aria-disabled={afterCount < 2}
          >
            <Link
              href={`/jobs/${job.id}/complete`}
              onClick={(e) => {
                if (afterCount < 2) e.preventDefault();
              }}
            >
              <Square className="h-4 w-4" />
              Finish &amp; submit
            </Link>
          </Button>
          {afterCount < 2 ? (
            <p className="text-[11px] leading-relaxed text-stone">
              At least 2 after photos required before submitting (FR-7.6).
            </p>
          ) : null}
        </>
      ) : null}

      {job.status === "paused" ? (
        <Button
          variant="primary"
          onClick={() =>
            run("resume job", () => resumeJob(job.id), {
              title: "Work resumed",
              description: "Timer is running again.",
            })
          }
        >
          <Play className="h-4 w-4" />
          Resume work
        </Button>
      ) : null}

      {job.status === "awaitingConfirm" ? (
        <Button asChild variant="primary">
          <Link href={`/jobs/${job.id}/awaiting-confirm`}>
            <CheckCircle2 className="h-4 w-4" />
            Awaiting customer confirm
          </Link>
        </Button>
      ) : null}

      {job.status === "completed" ? (
        <p className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-[12.5px] font-medium text-[#0a7a0a]">
          Completed. Nice work — earnings are queued for payout per policy.
        </p>
      ) : null}

      {job.status === "cancelled" || job.status === "disputed" ? (
        <p className="rounded-md border border-sand bg-warm/60 px-3 py-2 text-[12.5px] text-stone">
          This job is no longer active.
        </p>
      ) : (
        <Button asChild variant="outline">
          <Link href={`/jobs/${job.id}/cancel`}>
            <XOctagon className="h-4 w-4" />
            Cancel job
          </Link>
        </Button>
      )}
    </Card>
  );
}
