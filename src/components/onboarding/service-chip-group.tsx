"use client";

import {
  Brush,
  Car,
  Hammer,
  Sparkles,
  Trees,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ServiceCategory } from "@/lib/auth/types";

type CategoryMeta = {
  label: string;
  description: string;
  icon: LucideIcon;
};

const META: Record<ServiceCategory, CategoryMeta> = {
  cleaning: {
    label: "Cleaning",
    description: "Residential + move-in / out",
    icon: Sparkles,
  },
  lawn: {
    label: "Lawn & snow",
    description: "Mowing, trimming, snow removal",
    icon: Trees,
  },
  detailing: {
    label: "Auto detailing",
    description: "Interior + exterior, at-home",
    icon: Car,
  },
  hauling: {
    label: "Hauling & junk",
    description: "Small loads, furniture, yard waste",
    icon: Truck,
  },
  handyman: {
    label: "Handyman",
    description: "Installs, repairs, assembly",
    icon: Hammer,
  },
  other: {
    label: "Other",
    description: "Tell us what you do",
    icon: Brush,
  },
};

export const ALL_CATEGORIES: ServiceCategory[] = [
  "cleaning",
  "lawn",
  "detailing",
  "hauling",
  "handyman",
  "other",
];

export function categoryLabel(c: ServiceCategory): string {
  return META[c]?.label ?? c;
}

/**
 * Multi-select category picker rendered as a 2-column grid of cards.
 * Each card has an icon, label, and description. Tap to toggle.
 */
export function ServiceChipGroup({
  value,
  onChange,
}: {
  value: ServiceCategory[];
  onChange: (next: ServiceCategory[]) => void;
}) {
  const set = new Set(value);
  const toggle = (c: ServiceCategory) => {
    const next = new Set(set);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    onChange(ALL_CATEGORIES.filter((x) => next.has(x)));
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {ALL_CATEGORIES.map((c) => {
        const meta = META[c];
        const Icon = meta.icon;
        const active = set.has(c);
        return (
          <button
            key={c}
            type="button"
            onClick={() => toggle(c)}
            aria-pressed={active}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
              active
                ? "border-gold bg-gold/10 shadow-[0_4px_14px_rgba(200,164,74,0.15)]"
                : "border-sand bg-cream hover:border-mid hover:bg-warm/50"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid h-10 w-10 flex-none place-items-center rounded-lg",
                active ? "bg-gold/20 text-forest" : "bg-warm text-mid"
              )}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  "block text-[14px] font-semibold",
                  active ? "text-forest" : "text-forest/90"
                )}
              >
                {meta.label}
              </span>
              <span className="mt-0.5 block text-[12px] leading-[1.5] text-stone">
                {meta.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
