"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { AvailabilityTemplate } from "@/lib/mock/availability";
import { totalWeeklyHours } from "@/lib/mock/availability";

type Props = {
  templates: AvailabilityTemplate[];
  value?: string;
  onChoose: (template: AvailabilityTemplate) => void;
  className?: string;
};

/**
 * A card-grid of pre-canned availability templates. Picking one
 * replaces the current weekly pattern (consumer decides whether to
 * confirm first).
 */
export function TemplatePicker({
  templates,
  value,
  onChoose,
  className,
}: Props) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {templates.map((tpl) => {
        const active = tpl.id === value;
        const hours = totalWeeklyHours({
          userId: "",
          weekly: tpl.weekly,
          blackouts: [],
          travelRadiusKm: 0,
          autoAccept: false,
        });
        return (
          <button
            key={tpl.id}
            type="button"
            onClick={() => onChoose(tpl)}
            className={cn(
              "group relative flex w-full flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all",
              active
                ? "border-forest bg-forest/[0.04]"
                : "border-sand/70 bg-cream hover:-translate-y-0.5 hover:border-spring hover:shadow-[0_12px_30px_rgba(12,21,9,0.06)]"
            )}
          >
            <span className="flex w-full items-start justify-between gap-3">
              <span className="font-semibold text-forest">{tpl.name}</span>
              {active && (
                <span className="grid h-5 w-5 place-items-center rounded-full bg-forest text-cream">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </span>
            <span className="text-[12.5px] leading-[1.5] text-stone">
              {tpl.description}
            </span>
            <span className="mt-1 inline-flex items-center gap-2 rounded-pill bg-warm px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-mid">
              {hours}h / week
            </span>
          </button>
        );
      })}
    </div>
  );
}
