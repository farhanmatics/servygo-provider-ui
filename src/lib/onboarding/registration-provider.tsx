"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  loadDraft,
  patchDraft,
  saveDraft,
  clearDraft,
} from "./draft-store";
import {
  canSubmit as canSubmitForBranch,
  readinessScore,
  stepsFor,
  type WizardStep,
} from "./steps";
import type {
  DraftForBranch,
  IndividualDraft,
  OnboardingBranch,
  OrganizationDraft,
} from "./types";

/**
 * Context wiring for a single onboarding branch. The layout for each
 * branch wraps its pages in `<RegistrationProvider branch=…>` so every
 * step reads and writes the same draft from sessionStorage.
 */

type RegistrationValue<B extends OnboardingBranch> = {
  branch: B;
  draft: DraftForBranch<B>;
  steps: WizardStep<B>[];
  readiness: number;
  canSubmit: boolean;

  patch: (patch: Partial<DraftForBranch<B>>) => void;
  /** Completely replace the draft (e.g. after a reset). */
  replace: (next: DraftForBranch<B>) => void;
  reset: () => void;

  /**
   * Flip `submitted=true` and fire the auth-layer onboardingComplete
   * which in turn flips the user to `pending-verification`. Pages
   * should call this from their review step.
   */
  submit: () => void;
};

const Ctx = React.createContext<RegistrationValue<OnboardingBranch> | null>(
  null
);

export function RegistrationProvider<B extends OnboardingBranch>({
  branch,
  children,
}: {
  branch: B;
  children: React.ReactNode;
}) {
  const { patchUser, completeOnboarding } = useAuth();

  const [draft, setDraft] = React.useState<DraftForBranch<B>>(
    () => ({} as DraftForBranch<B>)
  );

  // Hydrate from sessionStorage on mount (client-only to avoid SSR drift).
  // Reading sessionStorage during render would cause a hydration mismatch,
  // so we use the canonical "initialize from external source on mount"
  // pattern — hence the targeted disable.
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial hydration from sessionStorage
    setDraft(loadDraft(branch));
  }, [branch]);

  const patch = React.useCallback(
    (p: Partial<DraftForBranch<B>>) => {
      const next = patchDraft(branch, p);
      setDraft(next);
    },
    [branch]
  );

  const replace = React.useCallback(
    (next: DraftForBranch<B>) => {
      saveDraft(branch, next);
      setDraft(next);
    },
    [branch]
  );

  const reset = React.useCallback(() => {
    clearDraft(branch);
    setDraft({} as DraftForBranch<B>);
  }, [branch]);

  const submit = React.useCallback(() => {
    const next = patchDraft(branch, {
      submitted: true,
    } as Partial<DraftForBranch<B>>);
    setDraft(next);

    // Project the most useful fields onto the session user so the
    // dashboard greets them with their real name / org.
    if (branch === "individual") {
      const d = next as IndividualDraft;
      patchUser({
        firstName: d.profile?.firstName ?? undefined,
        lastName: d.profile?.lastName ?? undefined,
        avatarUrl: d.profile?.photoUrl ?? null,
      });
    } else {
      const d = next as OrganizationDraft;
      patchUser({
        firstName: d.business?.primaryContact?.firstName ?? undefined,
        lastName: d.business?.primaryContact?.lastName ?? undefined,
        organization: d.business?.legalName
          ? {
              id: "org_demo",
              legalName: d.business.legalName,
              displayName:
                d.business.displayName ?? d.business.legalName,
              logoUrl: d.business.logoUrl ?? null,
              categories: d.services?.categories ?? [],
              territories: d.coverage?.city
                ? [d.coverage.city]
                : [],
              verificationStatus: "pending",
              subscriptionTier: "starter",
            }
          : undefined,
      });
    }

    completeOnboarding();
  }, [branch, patchUser, completeOnboarding]);

  const steps = React.useMemo(() => stepsFor(branch), [branch]);
  const readiness = React.useMemo(
    () => readinessScore(branch, draft),
    [branch, draft]
  );
  const canSubmit = React.useMemo(
    () => canSubmitForBranch(branch, draft),
    [branch, draft]
  );

  const value = React.useMemo(
    () => ({
      branch,
      draft,
      steps,
      readiness,
      canSubmit,
      patch,
      replace,
      reset,
      submit,
    }),
    [branch, draft, steps, readiness, canSubmit, patch, replace, reset, submit]
  );

  return (
    <Ctx.Provider
      value={value as unknown as RegistrationValue<OnboardingBranch>}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useRegistration<
  B extends OnboardingBranch = OnboardingBranch
>(): RegistrationValue<B> {
  const v = React.useContext(Ctx);
  if (!v) {
    throw new Error(
      "useRegistration must be used inside <RegistrationProvider>"
    );
  }
  return v as unknown as RegistrationValue<B>;
}

export const useIndividualRegistration = () =>
  useRegistration<"individual">();

export const useOrganizationRegistration = () =>
  useRegistration<"organization">();
