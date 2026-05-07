"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { AvailabilityRecord } from "@/lib/mock/types";
import type { Job } from "@/lib/mock/types";

type Props = {
  record: AvailabilityRecord;
  jobs: Job[];
  className?: string;
};

/**
 * Minimalist month calendar. Each day shows:
 *   - Availability indicator (spring dot when weekday has any window)
 *   - Blackout tint (sand overlay when the date intersects a blackout)
 *   - Up to 2 job chips + overflow counter
 *
 * Self-contained navigation (prev/next month + "Today"). No external deps.
 */
export function MonthCalendar({ record, jobs, className }: Props) {
  const [cursor, setCursor] = React.useState(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const monthLabel = cursor.toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = new Date(
    cursor.getFullYear(),
    cursor.getMonth() + 1,
    0
  ).getDate();
  const firstWeekday = cursor.getDay(); // 0 = Sun
  // Offset so Monday is the first column (ISO).
  const leadingBlanks = (firstWeekday + 6) % 7;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Index jobs by yyyy-mm-dd
  const jobsByDay = React.useMemo(() => {
    const map = new Map<string, Job[]>();
    for (const j of jobs) {
      const d = new Date(j.scheduledFor);
      const key = keyFor(d);
      const bucket = map.get(key) ?? [];
      bucket.push(j);
      map.set(key, bucket);
    }
    return map;
  }, [jobs]);

  // Pre-compute which dates fall inside a blackout
  const blackoutRanges = record.blackouts.map((b) => ({
    start: new Date(b.startsAt).getTime(),
    end: new Date(b.endsAt).getTime(),
    reason: b.reason,
  }));

  const weekdaysSet = new Set<number>(record.weekly.map((w) => w.weekday));

  function shift(amount: number) {
    const next = new Date(cursor);
    next.setMonth(next.getMonth() + amount);
    setCursor(next);
  }

  function goToday() {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    setCursor(d);
  }

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < leadingBlanks; i++) {
    cells.push(
      <div
        key={`b-${i}`}
        className="min-h-[96px] border-t border-sand/40 bg-warm/20"
      />
    );
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(cursor.getFullYear(), cursor.getMonth(), day);
    const key = keyFor(date);
    const isToday = date.getTime() === today.getTime();
    const weekday = date.getDay();
    const dayJobs = jobsByDay.get(key) ?? [];
    const inBlackout = blackoutRanges.some(
      (r) => date.getTime() >= r.start && date.getTime() <= r.end
    );
    const hasAvailability = weekdaysSet.has(weekday);

    cells.push(
      <div
        key={key}
        className={cn(
          "relative flex min-h-[96px] flex-col gap-1 border-t border-sand/40 p-2 text-left",
          (weekday === 0 || weekday === 6) && "bg-warm/30",
          inBlackout && "bg-[#f3e6cf]/60"
        )}
      >
        <div className="flex items-center justify-between">
          <span
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px]",
              isToday
                ? "bg-forest font-semibold text-cream"
                : "text-forest"
            )}
          >
            {day}
          </span>
          {hasAvailability && !inBlackout && (
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full bg-leaf"
              title="Available this weekday"
            />
          )}
        </div>
        <div className="flex flex-col gap-1">
          {dayJobs.slice(0, 2).map((j) => (
            <span
              key={j.id}
              className="truncate rounded-md bg-forest/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-forest"
              title={j.title}
            >
              {new Date(j.scheduledFor).toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              · {j.title}
            </span>
          ))}
          {dayJobs.length > 2 && (
            <span className="text-[10px] text-stone">
              +{dayJobs.length - 2} more
            </span>
          )}
          {inBlackout && dayJobs.length === 0 && (
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#7a5a00]">
              Blackout
            </span>
          )}
        </div>
      </div>
    );
  }

  // Trailing blanks so the final row is complete.
  const trailing = (7 - ((leadingBlanks + daysInMonth) % 7)) % 7;
  for (let i = 0; i < trailing; i++) {
    cells.push(
      <div
        key={`t-${i}`}
        className="min-h-[96px] border-t border-sand/40 bg-warm/20"
      />
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-sand/70 bg-cream",
        className
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-sand/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shift(-1)}
            aria-label="Previous month"
            className="grid h-8 w-8 place-items-center rounded-full border border-sand text-mid transition-colors hover:border-mid hover:text-forest"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            aria-label="Next month"
            className="grid h-8 w-8 place-items-center rounded-full border border-sand text-mid transition-colors hover:border-mid hover:text-forest"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="rounded-pill border border-sand px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-forest transition-colors hover:border-forest"
          >
            Today
          </button>
        </div>
        <p className="font-serif text-xl text-forest">{monthLabel}</p>
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.08em] text-stone">
          <Legend tone="bg-leaf" label="Available" />
          <Legend tone="bg-[#f3e6cf]" label="Blackout" />
          <Legend tone="bg-forest/20" label="Job" />
        </div>
      </header>

      <div className="grid grid-cols-7 bg-warm/30">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div
            key={d}
            className="px-2 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.1em] text-stone"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 bg-cream">{cells}</div>
    </div>
  );
}

function keyFor(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function Legend({ tone, label }: { tone: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", tone)} aria-hidden />
      {label}
    </span>
  );
}
