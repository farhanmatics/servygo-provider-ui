"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";
import type { AvailabilityWindow } from "@/lib/mock/types";
import { WEEKDAY_SHORT } from "@/lib/mock/availability";

type Props = {
  /** Weekly availability to render + edit. */
  value: AvailabilityWindow[];
  onChange?: (next: AvailabilityWindow[]) => void;
  /** Half-hour slots between these hours (inclusive start, exclusive end). */
  startHour?: number;
  endHour?: number;
  /** When true, render-only (no pointer editing). */
  readOnly?: boolean;
  /** Optional overlay: booked-job blocks shown ghosted over the grid. */
  overlays?: Array<{
    weekday: number;
    start: string;
    end: string;
    label?: string;
  }>;
  className?: string;
};

type Cell = { weekday: number; slot: number };

/**
 * Weekly availability editor.
 *
 * - 7 columns (Mon → Sun) × half-hour rows between `startHour`–`endHour`.
 * - Click a cell to toggle; click + drag to paint a range.
 * - Contiguous painted cells collapse into a single `AvailabilityWindow`
 *   on release.
 * - Renders booked-job `overlays` as muted forest blocks so the user can
 *   see where their availability is already committed.
 */
export function WeekGrid({
  value,
  onChange,
  startHour = 6,
  endHour = 22,
  readOnly,
  overlays = [],
  className,
}: Props) {
  const slotsPerHour = 2;
  const totalSlots = (endHour - startHour) * slotsPerHour;

  // Flatten the weekly windows into a selection set for fast lookups.
  const selection = React.useMemo(() => flattenToSet(value, startHour, slotsPerHour, totalSlots), [
    value,
    startHour,
    slotsPerHour,
    totalSlots,
  ]);

  // Paint tracking -----------------------------------------------------
  const [painting, setPainting] = React.useState<{
    mode: "add" | "remove";
    lastCell: Cell;
    draft: Set<string>;
  } | null>(null);

  const key = (c: Cell) => `${c.weekday}:${c.slot}`;

  const effectiveSelection = React.useMemo(() => {
    if (!painting) return selection;
    const next = new Set(selection);
    for (const k of painting.draft) {
      if (painting.mode === "add") next.add(k);
      else next.delete(k);
    }
    return next;
  }, [painting, selection]);

  function beginPaint(cell: Cell) {
    if (readOnly) return;
    const isSelected = selection.has(key(cell));
    setPainting({
      mode: isSelected ? "remove" : "add",
      lastCell: cell,
      draft: new Set([key(cell)]),
    });
  }

  function extendPaint(cell: Cell) {
    if (!painting) return;
    if (painting.lastCell.weekday === cell.weekday && painting.lastCell.slot === cell.slot)
      return;
    const draft = new Set(painting.draft);
    const [minS, maxS] =
      cell.slot < painting.lastCell.slot
        ? [cell.slot, painting.lastCell.slot]
        : [painting.lastCell.slot, cell.slot];
    // Paint a line on the same weekday from anchor to cursor
    draft.clear();
    for (let s = minS; s <= maxS; s++) {
      draft.add(key({ weekday: cell.weekday, slot: s }));
    }
    setPainting({
      mode: painting.mode,
      lastCell: painting.lastCell,
      draft,
    });
  }

  function endPaint() {
    if (!painting) return;
    const next = new Set(selection);
    for (const k of painting.draft) {
      if (painting.mode === "add") next.add(k);
      else next.delete(k);
    }
    setPainting(null);
    onChange?.(unflattenFromSet(next, startHour, slotsPerHour));
  }

  // Cancel an in-progress paint when the pointer leaves the grid
  function onPointerLeaveGrid() {
    if (painting) endPaint();
  }

  // Render -------------------------------------------------------------
  const rows: number[] = [];
  for (let s = 0; s < totalSlots; s++) rows.push(s);
  const weekdays = [1, 2, 3, 4, 5, 6, 0]; // Mon → Sun

  return (
    <div
      className={cn("overflow-x-auto", className)}
      onPointerLeave={onPointerLeaveGrid}
    >
      <div
        className="min-w-[560px] select-none"
        role="grid"
        aria-label="Weekly availability"
      >
        {/* Header row */}
        <div className="sticky top-0 z-10 grid grid-cols-[56px_repeat(7,1fr)] border-b border-sand/70 bg-cream">
          <div />
          {weekdays.map((d) => (
            <div
              key={d}
              className="px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-stone"
            >
              {WEEKDAY_SHORT[d]}
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="grid grid-cols-[56px_repeat(7,1fr)]">
          {/* Time rail + slot rows */}
          {rows.map((slot) => {
            const hour = startHour + Math.floor(slot / slotsPerHour);
            const isHourLine = slot % slotsPerHour === 0;
            const showLabel = isHourLine;
            return (
              <React.Fragment key={slot}>
                <div
                  className={cn(
                    "flex h-6 items-start justify-end pr-2 text-[10px] text-stone",
                    isHourLine ? "border-t border-sand/70" : ""
                  )}
                >
                  {showLabel && formatHourLabel(hour)}
                </div>
                {weekdays.map((weekday) => {
                  const cell: Cell = { weekday, slot };
                  const selected = effectiveSelection.has(key(cell));
                  const overlay = matchOverlay(overlays, weekday, slot, startHour, slotsPerHour);
                  return (
                    <button
                      key={`${weekday}-${slot}`}
                      type="button"
                      role="gridcell"
                      aria-selected={selected}
                      aria-label={`${WEEKDAY_SHORT[weekday]} ${formatHourLabel(
                        hour,
                        slot
                      )}`}
                      disabled={readOnly}
                      onPointerDown={(e) => {
                        if (readOnly) return;
                        e.preventDefault();
                        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                        beginPaint(cell);
                      }}
                      onPointerEnter={(e) => {
                        if (e.buttons !== 1) return;
                        extendPaint(cell);
                      }}
                      onPointerUp={endPaint}
                      className={cn(
                        "relative h-6 border-l border-sand/40 transition-colors",
                        isHourLine && "border-t border-sand/70",
                        selected
                          ? "bg-forest/85 hover:bg-forest"
                          : "bg-cream hover:bg-warm/60",
                        overlay && "ring-1 ring-inset ring-gold/50"
                      )}
                    >
                      {overlay && (
                        <span
                          aria-hidden
                          className="absolute inset-0 bg-gold/10"
                        />
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- */
/* Helpers                                                          */
/* --------------------------------------------------------------- */

function flattenToSet(
  windows: AvailabilityWindow[],
  startHour: number,
  slotsPerHour: number,
  totalSlots: number
): Set<string> {
  const set = new Set<string>();
  for (const w of windows) {
    const [sH, sM] = w.start.split(":").map(Number);
    const [eH, eM] = w.end.split(":").map(Number);
    const startSlot = Math.max(0, (sH - startHour) * slotsPerHour + Math.floor(sM / 30));
    const endSlot = Math.min(totalSlots, (eH - startHour) * slotsPerHour + Math.ceil(eM / 30));
    for (let s = startSlot; s < endSlot; s++) {
      set.add(`${w.weekday}:${s}`);
    }
  }
  return set;
}

function unflattenFromSet(
  set: Set<string>,
  startHour: number,
  slotsPerHour: number
): AvailabilityWindow[] {
  // Group slots by weekday, then collapse consecutive runs
  const byDay: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const k of set) {
    const [d, s] = k.split(":").map(Number);
    byDay[d].push(s);
  }
  const windows: AvailabilityWindow[] = [];
  for (const day of Object.keys(byDay)) {
    const d = Number(day) as AvailabilityWindow["weekday"];
    const slots = byDay[d].slice().sort((a, b) => a - b);
    if (slots.length === 0) continue;
    let runStart = slots[0];
    let prev = slots[0];
    for (let i = 1; i <= slots.length; i++) {
      const cur = slots[i];
      if (cur === prev + 1) {
        prev = cur;
        continue;
      }
      const startHH = startHour + Math.floor(runStart / slotsPerHour);
      const startMM = (runStart % slotsPerHour) * (60 / slotsPerHour);
      const endSlot = prev + 1;
      const endHH = startHour + Math.floor(endSlot / slotsPerHour);
      const endMM = (endSlot % slotsPerHour) * (60 / slotsPerHour);
      windows.push({
        weekday: d,
        start: pad(startHH) + ":" + pad(startMM),
        end: pad(endHH) + ":" + pad(endMM),
      });
      if (cur !== undefined) {
        runStart = cur;
        prev = cur;
      }
    }
  }
  return windows;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatHourLabel(hour: number, slot?: number): string {
  const half = typeof slot === "number" && slot % 2 === 1;
  const h = ((hour + 11) % 12) + 1;
  const suffix = hour >= 12 ? "pm" : "am";
  return half ? `${h}:30 ${suffix}` : `${h} ${suffix}`;
}

function matchOverlay(
  overlays: Array<{ weekday: number; start: string; end: string }>,
  weekday: number,
  slot: number,
  startHour: number,
  slotsPerHour: number
): boolean {
  return overlays.some((o) => {
    if (o.weekday !== weekday) return false;
    const [sH, sM] = o.start.split(":").map(Number);
    const [eH, eM] = o.end.split(":").map(Number);
    const startSlot = (sH - startHour) * slotsPerHour + Math.floor(sM / 30);
    const endSlot = (eH - startHour) * slotsPerHour + Math.ceil(eM / 30);
    return slot >= startSlot && slot < endSlot;
  });
}
