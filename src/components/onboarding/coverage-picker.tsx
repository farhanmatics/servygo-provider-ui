"use client";

import { MapPin, Radar } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { CoverageDraft } from "@/lib/onboarding/types";

/**
 * Lightweight coverage form. Full `LocationPicker` (map + draggable
 * pin + postal lookup) lands in Phase C once the shared component is
 * built. For now we collect enough to render a plausible coverage
 * chip on the dashboard: city + postal + radius.
 */

export function CoveragePicker({
  value,
  onChange,
}: {
  value: CoverageDraft;
  onChange: (next: CoverageDraft) => void;
}) {
  const patch = (p: Partial<CoverageDraft>) => onChange({ ...value, ...p });

  const radius = value.radiusKm ?? 15;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field
          label="Home / base address"
          hint="We only share the city with customers."
          className="sm:col-span-2"
        >
          <Input
            value={value.homeAddressLine ?? ""}
            onChange={(e) => patch({ homeAddressLine: e.target.value })}
            placeholder="1234 Broad St"
          />
        </Field>
        <Field label="City" required>
          <Input
            value={value.city ?? ""}
            onChange={(e) => patch({ city: e.target.value })}
            placeholder="Regina"
          />
        </Field>
        <Field label="Province / region">
          <Input
            value={value.region ?? ""}
            onChange={(e) => patch({ region: e.target.value })}
            placeholder="SK"
          />
        </Field>
        <Field label="Postal code" required>
          <Input
            value={value.postalCode ?? ""}
            onChange={(e) =>
              patch({ postalCode: e.target.value.toUpperCase() })
            }
            placeholder="S4P 1A1"
          />
        </Field>
      </div>

      <div className="rounded-xl border border-sand bg-warm/40 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-forest">
            <Radar className="h-4 w-4 text-gold" /> Travel radius
          </span>
          <span className="text-[13px] font-semibold text-forest">
            {radius} km
          </span>
        </div>
        <input
          aria-label="Travel radius in kilometres"
          type="range"
          min={2}
          max={75}
          step={1}
          value={radius}
          onChange={(e) => patch({ radiusKm: Number(e.target.value) })}
          className="w-full accent-[color:var(--color-gold)]"
        />
        <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-[1.55] text-stone">
          <MapPin className="mt-0.5 h-3.5 w-3.5 flex-none text-mid" />
          Jobs more than {radius} km away will show as{" "}
          <em>outside your territory</em> with a soft-block when opened.
          You can adjust this any time from Settings.
        </p>
      </div>
    </div>
  );
}
