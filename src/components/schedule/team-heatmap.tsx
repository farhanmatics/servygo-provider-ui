"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { AvailabilityRecord } from "@/lib/mock/types";
import { minutesPerWeekday, WEEKDAY_SHORT } from "@/lib/mock/availability";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

type Row = {
  userId: string;
  name: string;
  title?: string;
  status: "active" | "invited" | "paused" | "removed";
  record: AvailabilityRecord;
};

type Props = {
  rows: Row[];
  className?: string;
};

/**
 * Matrix view of the whole workforce × weekdays. Cell intensity = minutes
 * of availability that day. Each row links to `/team/[workerId]` for the
 * detail page (shipping in Phase E) and to the assign form for quick
 * override.
 */
export function TeamHeatmap({ rows, className }: Props) {
  const orderedWeekdays = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div className={cn("overflow-x-auto rounded-xl border border-sand/70 bg-cream", className)}>
      <table className="min-w-[720px] w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-sand/70 bg-warm/40">
            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
              Worker
            </th>
            {orderedWeekdays.map((d) => (
              <th
                key={d}
                className="px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
              >
                {WEEKDAY_SHORT[d]}
              </th>
            ))}
            <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
              Assign
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const perDay = minutesPerWeekday(row.record);
            const max = Math.max(...Object.values(perDay), 60);
            return (
              <tr
                key={row.userId}
                className="border-b border-sand/40 last:border-b-0"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={row.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-forest">
                        {row.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-stone">
                        {row.title ?? "Worker"}{" "}
                        {row.status !== "active" && (
                          <Badge
                            tone={row.status === "invited" ? "gold" : "sand"}
                            className="ml-1"
                          >
                            {row.status}
                          </Badge>
                        )}
                      </p>
                    </div>
                  </div>
                </td>
                {orderedWeekdays.map((d) => {
                  const minutes = perDay[d];
                  const intensity = minutes === 0 ? 0 : Math.min(1, minutes / max);
                  return (
                    <td key={d} className="px-1 py-1">
                      <div
                        className="mx-auto flex h-12 w-full min-w-[42px] max-w-[72px] flex-col items-center justify-center rounded-md transition-colors"
                        style={{
                          backgroundColor: intensity === 0
                            ? "var(--color-warm, #f6f0e5)"
                            : `rgba(90, 139, 69, ${0.18 + intensity * 0.55})`,
                        }}
                      >
                        <span className="text-[11px] font-semibold text-forest">
                          {minutes === 0 ? "—" : `${Math.round(minutes / 60)}h`}
                        </span>
                      </div>
                    </td>
                  );
                })}
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/schedule/workers/${row.userId}/assign`}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest hover:underline"
                  >
                    Edit <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
