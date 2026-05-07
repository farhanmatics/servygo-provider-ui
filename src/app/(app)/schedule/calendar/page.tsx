"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { Card } from "@/components/ui/card";
import { MonthCalendar } from "@/components/schedule/month-calendar";
import { StatusDot } from "@/components/ui/status-dot";
import {
  getAvailabilityFor,
  formatDateRange,
} from "@/lib/mock/availability";
import { SEED_JOBS } from "@/lib/mock/seeds";
import type { AvailabilityRecord, Job } from "@/lib/mock/types";

/**
 * 4.3 — Month-view calendar. Overlays weekly availability, blackouts, and
 * scheduled jobs so the user can see the month shape at a glance.
 */
export default function ScheduleCalendarPage() {
  const { user, persona } = useAuth();
  const [record, setRecord] = React.useState<AvailabilityRecord | null>(null);
  // Snapshot "now" once — `Date.now()` is impure at render.
  const [mountNow] = React.useState<number>(() => Date.now());

  React.useEffect(() => {
    if (!user) return;
    // Client-only hydration from the sessionStorage mock store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecord(getAvailabilityFor(user.id));
  }, [user]);

  if (!user || !persona || !record) return null;

  const relevantJobs: Job[] =
    persona === "company"
      ? SEED_JOBS
      : SEED_JOBS.filter(
          (j) => j.assignedTo === user.id || j.status === "offered"
        );

  const activeBlackouts = record.blackouts
    .filter((b) => new Date(b.endsAt).getTime() >= mountNow)
    .slice(0, 4);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <MonthCalendar record={record} jobs={relevantJobs} />

      <aside className="flex flex-col gap-4">
        <Card className="flex flex-col gap-3">
          <h3 className="font-serif text-lg text-forest">
            Upcoming blackouts
          </h3>
          {activeBlackouts.length === 0 ? (
            <p className="text-[13px] text-stone">
              No blackouts on the horizon. The whole month is up for grabs.
            </p>
          ) : (
            <ul className="flex flex-col gap-2 text-[13px]">
              {activeBlackouts.map((b) => (
                <li
                  key={b.id}
                  className="flex items-start gap-2 rounded-lg border border-sand/60 bg-warm/30 p-2.5"
                >
                  <StatusDot tone="gold" />
                  <div className="min-w-0">
                    <p className="font-semibold text-forest">
                      {formatDateRange(b.startsAt, b.endsAt)}
                    </p>
                    <p className="truncate text-[12px] text-stone">
                      {b.reason ?? "No reason"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/schedule/blackouts"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest hover:underline"
          >
            Manage blackouts <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        <Card className="flex flex-col gap-3">
          <h3 className="font-serif text-lg text-forest">What you&apos;re seeing</h3>
          <ul className="flex flex-col gap-2 text-[12.5px] leading-[1.55] text-stone">
            <li>
              <strong className="text-forest">Green dot</strong> — your weekly
              availability includes that weekday.
            </li>
            <li>
              <strong className="text-forest">Sand tint</strong> — date falls
              inside a blackout. Offers will skip you.
            </li>
            <li>
              <strong className="text-forest">Forest chips</strong> — jobs
              already scheduled for that day.
            </li>
          </ul>
        </Card>
      </aside>
    </div>
  );
}
