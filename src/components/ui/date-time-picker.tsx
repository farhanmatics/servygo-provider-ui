"use client";

import * as React from "react";
import { Calendar, Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = {
  /** ISO datetime. */
  value?: string;
  onChange: (next: string) => void;
  /** How far ahead the date can be (in days). */
  maxDaysAhead?: number;
  className?: string;
};

/**
 * Lightweight date + time picker built on native inputs. Two side-by-side
 * fields are merged back into a single ISO string for wizard state.
 */
export function DateTimePicker({
  value,
  onChange,
  maxDaysAhead = 60,
  className,
}: Props) {
  const today = React.useMemo(() => new Date(), []);
  const minDate = formatDate(today);
  const maxDate = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + maxDaysAhead);
    return formatDate(d);
  }, [maxDaysAhead]);

  const [datePart, timePart] = React.useMemo(() => {
    if (!value) return ["", ""];
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return ["", ""];
    return [formatDate(d), formatTime(d)];
  }, [value]);

  const update = (date: string, time: string) => {
    if (!date) return;
    const t = time || "10:00";
    const merged = new Date(`${date}T${t}:00`);
    if (!Number.isNaN(merged.getTime())) {
      onChange(merged.toISOString());
    }
  };

  return (
    <div className={cn("grid gap-3 sm:grid-cols-[1.2fr_1fr]", className)}>
      <label className="relative">
        <span className="sr-only">Date</span>
        <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mid" />
        <input
          type="date"
          min={minDate}
          max={maxDate}
          value={datePart}
          onChange={(e) => update(e.target.value, timePart)}
          className="h-12 w-full rounded-md border border-sand bg-cream pl-10 pr-3 text-[14px] text-forest hover:border-stone/70 focus:border-gold focus:outline-none"
        />
      </label>
      <label className="relative">
        <span className="sr-only">Time</span>
        <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mid" />
        <input
          type="time"
          step={1800}
          value={timePart}
          onChange={(e) => update(datePart || minDate, e.target.value)}
          className="h-12 w-full rounded-md border border-sand bg-cream pl-10 pr-3 text-[14px] text-forest hover:border-stone/70 focus:border-gold focus:outline-none"
        />
      </label>
    </div>
  );
}

function formatDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatTime(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}
