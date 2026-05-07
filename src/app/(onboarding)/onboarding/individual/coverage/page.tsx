"use client";

import { Card } from "@/components/ui/card";
import { CoveragePicker } from "@/components/onboarding/coverage-picker";
import { StepNav } from "@/components/onboarding/step-nav";
import { useIndividualRegistration } from "@/lib/onboarding/registration-provider";

export default function IndividualCoverageStep() {
  const { draft, patch } = useIndividualRegistration();
  const c = draft.coverage ?? {};

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 3 · Where you&apos;ll work
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Set the centre of your service area and how far you&apos;re willing to
          drive. Jobs outside your radius will still show up, but we&apos;ll
          soft-block them with an explainer so customers know why.
        </p>
      </header>

      <CoveragePicker
        value={c}
        onChange={(next) => patch({ coverage: next })}
      />

      <StepNav />
    </Card>
  );
}
