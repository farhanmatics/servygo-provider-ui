"use client";

import { Clock3, MapPin, Zap } from "lucide-react";
import type { AvailabilityRecord } from "@/lib/mock/types";
import {
  minutesPerWeekday,
  totalWeeklyHours,
  WEEKDAY_SHORT,
} from "@/lib/mock/availability";
import { StatusDot } from "@/components/ui/status-dot";

/**
 * Compact "readiness" panel that sits beside the weekly grid. Shows
 * total hours, a mini-bar per day, travel radius, and auto-accept.
 */
export function ScheduleSummary({ record }: { record: AvailabilityRecord }) {
  const hours = totalWeeklyHours(record);
  const perDay = minutesPerWeekday(record);
  const maxMinutes = Math.max(...Object.values(perDay), 60);
  const orderedWeekdays = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-sand/70 bg-warm/40 p-5">
      <div>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
          This week
        </p>
        <p className="mt-1 font-serif text-[28px] leading-none text-forest">
          {hours}h
        </p>
        <p className="mt-0.5 text-[12px] text-stone">
          available across {Object.values(perDay).filter((m) => m > 0).length}{" "}
          day(s)
        </p>
      </div>

      <div className="flex items-end justify-between gap-1.5">
        {orderedWeekdays.map((d) => {
          const pct = Math.round((perDay[d] / maxMinutes) * 100);
          return (
            <div key={d} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span
                aria-hidden
                className="flex h-20 w-full items-end justify-center rounded-md bg-cream"
              >
                <span
                  className="w-full rounded-md bg-leaf/70"
                  style={{ height: `${Math.max(pct, 2)}%` }}
                />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-stone">
                {WEEKDAY_SHORT[d]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 border-t border-sand/70 pt-4 text-[13px]">
        <span className="flex items-center gap-2 text-mid">
          <Clock3 className="h-4 w-4 text-forest" />
          <span className="flex-1 text-stone">Travel radius</span>
          <span className="font-semibold text-forest">
            {record.travelRadiusKm} km
          </span>
        </span>
        <span className="flex items-center gap-2 text-mid">
          <Zap className="h-4 w-4 text-forest" />
          <span className="flex-1 text-stone">Auto-accept</span>
          <span className="flex items-center gap-1.5 font-semibold text-forest">
            <StatusDot tone={record.autoAccept ? "leaf" : "stone"} />
            {record.autoAccept ? "On" : "Off"}
          </span>
        </span>
        <span className="flex items-center gap-2 text-mid">
          <MapPin className="h-4 w-4 text-forest" />
          <span className="flex-1 text-stone">Blackouts</span>
          <span className="font-semibold text-forest">
            {record.blackouts.length}
          </span>
        </span>
      </div>
    </div>
  );
}
