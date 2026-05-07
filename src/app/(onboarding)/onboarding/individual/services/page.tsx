"use client";

import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ServiceChipGroup } from "@/components/onboarding/service-chip-group";
import { StepNav } from "@/components/onboarding/step-nav";
import { useIndividualRegistration } from "@/lib/onboarding/registration-provider";

export default function IndividualServicesStep() {
  const { draft, patch } = useIndividualRegistration();
  const s = draft.services ?? { categories: [] };

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 2 · Services you offer
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Pick every category you&apos;d happily take today. You can always
          add more later — we only show you jobs that match.
        </p>
      </header>

      <ServiceChipGroup
        value={s.categories}
        onChange={(categories) => patch({ services: { ...s, categories } })}
      />

      <Field
        label="Years of experience"
        hint="Roughly — for the primary category you picked above."
      >
        <Input
          type="number"
          min={0}
          max={60}
          value={s.yearsExperience ?? ""}
          onChange={(e) =>
            patch({
              services: {
                ...s,
                yearsExperience: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              },
            })
          }
          placeholder="5"
          className="max-w-[10rem]"
        />
      </Field>

      <StepNav />
    </Card>
  );
}
