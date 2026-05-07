"use client";

import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SinglePhotoUploader } from "@/components/onboarding/single-photo-uploader";
import { StepNav } from "@/components/onboarding/step-nav";
import { useIndividualRegistration } from "@/lib/onboarding/registration-provider";

export default function IndividualProfileStep() {
  const { draft, patch } = useIndividualRegistration();
  const p = draft.profile ?? {};

  const set = (x: Partial<typeof p>) =>
    patch({ profile: { ...p, ...x } });

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 1 · Your profile
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          This is what customers see next to their booking. Keep it warm
          and specific — think &ldquo;careful, on-time, 8 years of move-out
          cleans&rdquo; rather than a generic bio.
        </p>
      </header>

      <SinglePhotoUploader
        value={p.photoUrl}
        onChange={(url) => set({ photoUrl: url })}
        label="Upload profile photo"
        hint="Clear headshot, shoulders up. PNG or JPG, under 5 MB."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" required>
          <Input
            value={p.firstName ?? ""}
            onChange={(e) => set({ firstName: e.target.value })}
            placeholder="Alex"
          />
        </Field>
        <Field label="Last name" required>
          <Input
            value={p.lastName ?? ""}
            onChange={(e) => set({ lastName: e.target.value })}
            placeholder="Morgan"
          />
        </Field>
        <Field label="Pronouns" hint="Shown on your public profile (optional)">
          <Input
            value={p.pronouns ?? ""}
            onChange={(e) => set({ pronouns: e.target.value })}
            placeholder="they / them"
          />
        </Field>
        <Field label="Primary language" hint="We'll route matching jobs first">
          <Input
            value={p.primaryLanguage ?? ""}
            onChange={(e) => set({ primaryLanguage: e.target.value })}
            placeholder="English"
          />
        </Field>
        <Field
          label="Public headline"
          required
          hint="One line, up to 80 characters"
          className="sm:col-span-2"
        >
          <Input
            value={p.headline ?? ""}
            onChange={(e) => set({ headline: e.target.value.slice(0, 80) })}
            placeholder="Meticulous move-out cleans, finished on schedule."
            maxLength={80}
          />
        </Field>
        <Field
          label="About you"
          hint="Optional — a short paragraph customers read before booking"
          className="sm:col-span-2"
        >
          <Textarea
            rows={4}
            value={p.bio ?? ""}
            onChange={(e) => set({ bio: e.target.value })}
            placeholder="Eight years of turnover cleans for property managers in Regina. Own supplies, spotless check-out record."
          />
        </Field>
      </div>

      <StepNav />
    </Card>
  );
}
