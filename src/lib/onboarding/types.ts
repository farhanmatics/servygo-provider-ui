/**
 * Onboarding draft shapes.
 *
 * Drafts are stored per-branch in sessionStorage so hitting refresh in
 * the middle of step 3 doesn't blow away what the user typed on step 1.
 * Every field is optional; completion is enforced by the page-level
 * validators + the readiness calculator.
 */

import type { ServiceCategory } from "@/lib/auth/types";
import type { DocumentKind } from "@/lib/mock/types";

/* ------------------------------------------------------------------ *
 * Shared sub-shapes                                                   *
 * ------------------------------------------------------------------ */

export type DocumentDraft = {
  kind: DocumentKind;
  /** Local mock URL (blob: or placeholder) until the admin reviews. */
  previewUrl?: string;
  /** File name the user uploaded. */
  fileName?: string;
  uploadedAt?: string;
  expiresAt?: string;
};

export type CoverageDraft = {
  homeAddressLine?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  /** Approx. centre of the service area — radius applies from here. */
  lat?: number;
  lng?: number;
  radiusKm?: number;
  /** Secondary cities / municipalities the pro is happy to cover. */
  additionalCities?: string[];
};

export type ServicesDraft = {
  categories: ServiceCategory[];
  /** Freeform specialities per category (e.g. "move-out cleans"). */
  specialities?: Partial<Record<ServiceCategory, string[]>>;
  /** Years of experience for the primary category. */
  yearsExperience?: number;
};

export type BankDraft = {
  accountHolderName?: string;
  institutionNumber?: string;
  transitNumber?: string;
  accountLast4?: string;
  /** Defaults to CAD in Saskatchewan demo data. */
  currency?: string;
};

/* ------------------------------------------------------------------ *
 * Individual branch                                                   *
 * ------------------------------------------------------------------ */

export type IndividualDraft = {
  /** Step 1 — profile */
  profile?: {
    firstName?: string;
    lastName?: string;
    photoUrl?: string;
    pronouns?: string;
    primaryLanguage?: string;
    headline?: string;
    bio?: string;
  };

  /** Step 2 — services */
  services?: ServicesDraft;

  /** Step 3 — coverage */
  coverage?: CoverageDraft;

  /** Step 4 — documents */
  documents?: DocumentDraft[];

  /** Step 5 — payout (optional in the plan) */
  payout?: BankDraft & { skipped?: boolean };

  /** Set to true when the review step is submitted. */
  submitted?: boolean;
};

/* ------------------------------------------------------------------ *
 * Organization branch                                                 *
 * ------------------------------------------------------------------ */

export type OrgBusinessDraft = {
  legalName?: string;
  displayName?: string;
  businessNumber?: string;
  hstGst?: string;
  businessType?: "sole-prop" | "partnership" | "corporation" | "non-profit";
  logoUrl?: string;
  publicDescription?: string;
  primaryContact?: {
    firstName?: string;
    lastName?: string;
    role?: string;
    email?: string;
    phone?: string;
  };
};

export type OrgWorkerDraft = {
  /** Temp id used in the wizard to key React rows before the row is saved. */
  tempId: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  title?: string;
  /** Per-worker documents — required before the org can mark them active. */
  documents?: DocumentDraft[];
  /** Quick notes from the admin for the invite email. */
  note?: string;
};

export type OrganizationDraft = {
  business?: OrgBusinessDraft;
  services?: ServicesDraft;
  coverage?: CoverageDraft;
  /** Org-level docs (licence, insurance, WSIB…). */
  documents?: DocumentDraft[];
  /** Seed workers — each row carries its own doc list. */
  workers?: OrgWorkerDraft[];
  payout?: BankDraft & { commissionPct?: number; skipped?: boolean };
  submitted?: boolean;
};

export type OnboardingBranch = "individual" | "organization";

export type DraftForBranch<B extends OnboardingBranch> = B extends "individual"
  ? IndividualDraft
  : OrganizationDraft;
