/**
 * Step metadata for the onboarding wizards.
 *
 * Each step has:
 * - `id` — used for the step URL and the `onboardingStep` resume hint.
 * - `label` — shown in the stepper.
 * - `href` — canonical route.
 * - `complete(draft)` — returns true when the page's required fields are
 *   all populated. This drives both the stepper (green check) and the
 *   readiness rail (score %).
 *
 * Keeping the rule for "this step is done" next to its label lets us
 * compute readiness, unlock the review button, and render the stepper
 * all from the same source of truth.
 */

import type {
  DraftForBranch,
  IndividualDraft,
  OnboardingBranch,
  OrganizationDraft,
} from "./types";
import {
  INDIVIDUAL_REQUIRED_DOCS,
  ORG_REQUIRED_DOCS,
  REQUIRED_WORKER_DOCS,
} from "./documents";

export type WizardStep<B extends OnboardingBranch> = {
  id: string;
  label: string;
  href: string;
  description: string;
  complete: (draft: DraftForBranch<B>) => boolean;
  /** Whether the submit/next button is gated by `complete(draft)`. */
  required?: boolean;
};

/* ------------------------------------------------------------------ *
 * Individual branch — 6 steps                                         *
 * ------------------------------------------------------------------ */

export const INDIVIDUAL_STEPS: WizardStep<"individual">[] = [
  {
    id: "profile",
    label: "Profile",
    href: "/onboarding/individual/profile",
    description: "How customers recognise you",
    required: true,
    complete: (d) =>
      !!d.profile?.firstName &&
      !!d.profile?.lastName &&
      !!d.profile?.headline,
  },
  {
    id: "services",
    label: "Services",
    href: "/onboarding/individual/services",
    description: "What you're here to do",
    required: true,
    complete: (d) =>
      Array.isArray(d.services?.categories) &&
      (d.services?.categories?.length ?? 0) > 0,
  },
  {
    id: "coverage",
    label: "Coverage",
    href: "/onboarding/individual/coverage",
    description: "Where you'll take work",
    required: true,
    complete: (d) =>
      !!d.coverage?.city &&
      !!d.coverage?.postalCode &&
      typeof d.coverage?.radiusKm === "number",
  },
  {
    id: "documents",
    label: "Documents",
    href: "/onboarding/individual/documents",
    description: "ID + insurance + checks",
    required: true,
    complete: (d) => {
      const uploaded = new Set((d.documents ?? []).map((x) => x.kind));
      return INDIVIDUAL_REQUIRED_DOCS.every((k) => uploaded.has(k));
    },
  },
  {
    id: "payout",
    label: "Payout",
    href: "/onboarding/individual/payout",
    description: "Where we send your earnings",
    required: false,
    complete: (d) =>
      !!d.payout?.skipped ||
      (!!d.payout?.accountHolderName &&
        !!d.payout?.institutionNumber &&
        !!d.payout?.transitNumber &&
        !!d.payout?.accountLast4),
  },
  {
    id: "review",
    label: "Review",
    href: "/onboarding/individual/review",
    description: "Send for verification",
    required: true,
    complete: (d) => !!d.submitted,
  },
];

/* ------------------------------------------------------------------ *
 * Organization branch — 6 steps                                       *
 * ------------------------------------------------------------------ */

export const ORGANIZATION_STEPS: WizardStep<"organization">[] = [
  {
    id: "business",
    label: "Business",
    href: "/onboarding/organization/business",
    description: "Your company identity",
    required: true,
    complete: (d) =>
      !!d.business?.legalName &&
      !!d.business?.businessNumber &&
      !!d.business?.businessType &&
      !!d.business?.primaryContact?.email,
  },
  {
    id: "services",
    label: "Services & coverage",
    href: "/onboarding/organization/services",
    description: "What you deliver and where",
    required: true,
    complete: (d) =>
      Array.isArray(d.services?.categories) &&
      (d.services?.categories?.length ?? 0) > 0 &&
      !!d.coverage?.city &&
      typeof d.coverage?.radiusKm === "number",
  },
  {
    id: "documents",
    label: "Documents",
    href: "/onboarding/organization/documents",
    description: "Licences, WSIB, insurance",
    required: true,
    complete: (d) => {
      const uploaded = new Set((d.documents ?? []).map((x) => x.kind));
      return ORG_REQUIRED_DOCS.every((k) => uploaded.has(k));
    },
  },
  {
    id: "workers",
    label: "Workers",
    href: "/onboarding/organization/workers",
    description: "Seed your initial roster",
    required: false,
    complete: (d) => {
      const rows = d.workers ?? [];
      if (rows.length === 0) return true; // optional step
      // If any worker row exists, every row must have identity + each
      // worker must have the baseline documents uploaded.
      return rows.every((w) => {
        const uploaded = new Set((w.documents ?? []).map((x) => x.kind));
        return (
          !!w.firstName &&
          !!w.lastName &&
          !!w.email &&
          REQUIRED_WORKER_DOCS.every((k) => uploaded.has(k))
        );
      });
    },
  },
  {
    id: "payout",
    label: "Payout",
    href: "/onboarding/organization/payout",
    description: "Company bank + commission",
    required: false,
    complete: (d) =>
      !!d.payout?.skipped ||
      (!!d.payout?.accountHolderName &&
        !!d.payout?.institutionNumber &&
        !!d.payout?.accountLast4),
  },
  {
    id: "review",
    label: "Review",
    href: "/onboarding/organization/review",
    description: "Send for verification",
    required: true,
    complete: (d) => !!d.submitted,
  },
];

/* ------------------------------------------------------------------ *
 * Helpers                                                             *
 * ------------------------------------------------------------------ */

export function stepsFor<B extends OnboardingBranch>(
  branch: B
): WizardStep<B>[] {
  return (
    branch === "individual" ? INDIVIDUAL_STEPS : ORGANIZATION_STEPS
  ) as WizardStep<B>[];
}

export function currentStepIndex<B extends OnboardingBranch>(
  branch: B,
  pathname: string
): number {
  const steps = stepsFor(branch);
  const i = steps.findIndex((s) => pathname.startsWith(s.href));
  return i >= 0 ? i : 0;
}

/**
 * Percentage (0–100) of *required* steps a draft has completed.
 * Optional steps nudge the score but never gate the review button.
 */
export function readinessScore<B extends OnboardingBranch>(
  branch: B,
  draft: DraftForBranch<B>
): number {
  const steps = stepsFor(branch);
  const weightFull = steps.filter((s) => s.required).length;
  const weightBonus = steps.filter((s) => !s.required).length;
  const total = weightFull * 2 + weightBonus; // required steps count double
  let got = 0;
  for (const s of steps) {
    const done = s.complete(draft as IndividualDraft & OrganizationDraft);
    if (!done) continue;
    got += s.required ? 2 : 1;
  }
  return Math.round((got / total) * 100);
}

/** Whether the review/submit action is allowed. */
export function canSubmit<B extends OnboardingBranch>(
  branch: B,
  draft: DraftForBranch<B>
): boolean {
  const steps = stepsFor(branch);
  return steps
    .filter((s) => s.required && s.id !== "review")
    .every((s) => s.complete(draft as IndividualDraft & OrganizationDraft));
}
