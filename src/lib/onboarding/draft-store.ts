/**
 * Thin sessionStorage wrapper for onboarding drafts.
 *
 * Keeps wizards resumable across refreshes without dragging a full state
 * library in. One key per branch; shape is enforced by `types.ts`.
 */

import type {
  IndividualDraft,
  OnboardingBranch,
  OrganizationDraft,
  DraftForBranch,
} from "./types";

const KEYS: Record<OnboardingBranch, string> = {
  individual: "servygo.provider.onboarding.individual",
  organization: "servygo.provider.onboarding.organization",
};

export function loadDraft<B extends OnboardingBranch>(
  branch: B
): DraftForBranch<B> {
  if (typeof window === "undefined") return {} as DraftForBranch<B>;
  try {
    const raw = window.sessionStorage.getItem(KEYS[branch]);
    if (!raw) return {} as DraftForBranch<B>;
    return JSON.parse(raw) as DraftForBranch<B>;
  } catch {
    return {} as DraftForBranch<B>;
  }
}

export function saveDraft<B extends OnboardingBranch>(
  branch: B,
  draft: DraftForBranch<B>
): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEYS[branch], JSON.stringify(draft));
  } catch {
    /* quota / private-mode — ignore */
  }
}

export function clearDraft(branch: OnboardingBranch): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(KEYS[branch]);
  } catch {
    /* ignore */
  }
}

/** Helper to apply a partial patch and persist in one call. */
export function patchDraft<B extends OnboardingBranch>(
  branch: B,
  patch: Partial<DraftForBranch<B>>
): DraftForBranch<B> {
  const current = loadDraft(branch);
  const next = { ...current, ...patch } as DraftForBranch<B>;
  saveDraft(branch, next);
  return next;
}

/* Exported aliases so consumers don't have to type the generic. */
export const loadIndividualDraft = (): IndividualDraft =>
  loadDraft("individual");
export const loadOrganizationDraft = (): OrganizationDraft =>
  loadDraft("organization");
