"use client";

import * as React from "react";
import { CalendarOff, Trash2 } from "lucide-react";
import type { AvailabilityBlackout } from "@/lib/mock/types";
import { formatDateRange } from "@/lib/mock/availability";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

type Props = {
  blackouts: AvailabilityBlackout[];
  onRemove?: (id: string) => void;
  className?: string;
};

/**
 * Reusable list of blackout rows. Emits `onRemove` per row so callers
 * decide whether to optimistic-delete or confirm first.
 */
export function BlackoutList({ blackouts, onRemove, className }: Props) {
  // Snapshot "now" once per mount — `Date.now()` is impure during render,
  // so lazy-init state is the canonical escape hatch.
  const [now] = React.useState<number>(() => Date.now());

  if (blackouts.length === 0) {
    return (
      <EmptyState
        title="No blackouts"
        description="Mark a date range you can't work — holidays, family time, time off the grid — and the system won't send you offers during it."
      />
    );
  }

  return (
    <ul className={className}>
      {blackouts.map((b) => {
        const end = new Date(b.endsAt).getTime();
        const start = new Date(b.startsAt).getTime();
        const active = now >= start && now <= end;
        const past = now > end;
        return (
          <li
            key={b.id}
            className="flex items-start justify-between gap-3 border-b border-sand/70 py-3 last:border-b-0"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-lg bg-warm text-mid">
                <CalendarOff className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-forest">
                  {formatDateRange(b.startsAt, b.endsAt)}
                </p>
                <p className="mt-0.5 truncate text-[12.5px] text-stone">
                  {b.reason ?? "No reason provided"}
                </p>
              </div>
            </div>
            <div className="flex flex-none items-center gap-3">
              <Badge tone={active ? "warning" : past ? "sand" : "forest"}>
                {active ? "Active now" : past ? "Past" : "Upcoming"}
              </Badge>
              {onRemove && !past && (
                <button
                  type="button"
                  onClick={() => onRemove(b.id)}
                  aria-label="Remove blackout"
                  className="grid h-8 w-8 place-items-center rounded-full border border-sand text-mid transition-colors hover:border-danger hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
