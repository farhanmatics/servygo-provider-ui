"use client";

import { Card } from "@/components/ui/card";
import { CoveragePicker } from "@/components/onboarding/coverage-picker";
import { ServiceChipGroup } from "@/components/onboarding/service-chip-group";
import { StepNav } from "@/components/onboarding/step-nav";
import { useOrganizationRegistration } from "@/lib/onboarding/registration-provider";

export default function OrgServicesStep() {
  const { draft, patch } = useOrganizationRegistration();
  const s = draft.services ?? { categories: [] };

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 2 · Services &amp; coverage
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Pick every category the organisation can deliver, then set your
          primary service area. Individual workers can&apos;t opt out of
          categories — they inherit them from the org.
        </p>
      </header>

      <div>
        <p className="mb-3 text-[13px] font-semibold text-forest">
          What we deliver
        </p>
        <ServiceChipGroup
          value={s.categories}
          onChange={(categories) => patch({ services: { ...s, categories } })}
        />
      </div>

      <div>
        <p className="mb-3 text-[13px] font-semibold text-forest">
          Where we operate
        </p>
        <CoveragePicker
          value={draft.coverage ?? {}}
          onChange={(next) => patch({ coverage: next })}
        />
      </div>

      <StepNav />
    </Card>
  );
}
