/**
 * Which documents are required per branch / worker role and the
 * "why we need this" copy shown next to each upload control.
 *
 * Aligned with SRS §FR-1.3 (vetting) and the
 * `documents-and-compliance` module in the customer & provider
 * knowledge docs. Keep this as the single source of truth so the
 * onboarding wizard, the `/documents` shelf, and the admin console
 * agree on what counts.
 */

import type { DocumentKind } from "@/lib/mock/types";

export type DocumentRequirement = {
  kind: DocumentKind;
  label: string;
  /** User-facing explanation shown as helper text / tooltip. */
  rationale: string;
  /** `true` when the doc is mandatory to leave onboarding. */
  required: boolean;
  /** Optional expiry guidance. */
  expiryHint?: string;
};

/* ------------------------------------------------------------------ *
 * Individual provider                                                 *
 * ------------------------------------------------------------------ */

export const INDIVIDUAL_DOC_CATALOG: DocumentRequirement[] = [
  {
    kind: "government-id",
    label: "Government photo ID",
    rationale:
      "Confirms who we're sending jobs (and payouts) to. We never show it to customers.",
    required: true,
    expiryHint: "Must be valid for at least 60 days.",
  },
  {
    kind: "driver-licence",
    label: "Driver's licence",
    rationale:
      "Needed whenever a job requires driving on someone else's property.",
    required: true,
    expiryHint: "Renew before expiry to avoid pausing.",
  },
  {
    kind: "criminal-check",
    label: "Criminal record check",
    rationale:
      "Vulnerable-sector-compatible. Required by most residential customers.",
    required: true,
    expiryHint: "Refresh annually.",
  },
  {
    kind: "insurance-certificate",
    label: "Liability insurance",
    rationale:
      "Protects you (and us) if an accident happens on the job. Minimum $1M liability.",
    required: false,
    expiryHint: "We remind you 30 days before expiry.",
  },
  {
    kind: "tax-form",
    label: "Tax info (T2125 / GST)",
    rationale:
      "Needed to issue a year-end summary and send earnings without tax surprises.",
    required: false,
  },
];

export const INDIVIDUAL_REQUIRED_DOCS = INDIVIDUAL_DOC_CATALOG.filter(
  (d) => d.required
).map((d) => d.kind);

/* ------------------------------------------------------------------ *
 * Organization                                                        *
 * ------------------------------------------------------------------ */

export const ORG_DOC_CATALOG: DocumentRequirement[] = [
  {
    kind: "business-licence",
    label: "Business / corporate registration",
    rationale:
      "Proof the organisation is registered in your province. We match this to the business number.",
    required: true,
  },
  {
    kind: "insurance-certificate",
    label: "Commercial liability insurance",
    rationale:
      "Minimum $2M coverage for commercial service work. Expiry tracked automatically.",
    required: true,
    expiryHint: "Alerts fire 45 days before expiry.",
  },
  {
    kind: "tax-form",
    label: "HST / GST registration",
    rationale:
      "Required once your annual revenue crosses $30 K. Gets attached to every invoice.",
    required: true,
  },
  {
    kind: "vehicle-registration",
    label: "WSIB / workplace safety letter",
    rationale:
      "Confirms your workers are covered for on-the-job injuries.",
    required: false,
  },
  {
    kind: "government-id",
    label: "Primary contact photo ID",
    rationale:
      "One-time verification for the person running the account.",
    required: true,
  },
];

export const ORG_REQUIRED_DOCS = ORG_DOC_CATALOG.filter((d) => d.required).map(
  (d) => d.kind
);

/* ------------------------------------------------------------------ *
 * Per-worker baseline                                                 *
 * ------------------------------------------------------------------ */

/**
 * Baseline docs the *organization* must upload for every worker before
 * that worker can be activated. Echoes individual vetting but with the
 * responsibility shifted to the org admin.
 */
export const WORKER_DOC_CATALOG: DocumentRequirement[] = [
  {
    kind: "government-id",
    label: "Government photo ID",
    rationale: "Identity verification — your worker never sees it again.",
    required: true,
  },
  {
    kind: "criminal-check",
    label: "Criminal record check",
    rationale:
      "Most residential and all vulnerable-sector jobs require this.",
    required: true,
    expiryHint: "Refresh annually.",
  },
  {
    kind: "driver-licence",
    label: "Driver's licence",
    rationale: "Needed if the worker drives to jobs in a company vehicle.",
    required: false,
  },
];

export const REQUIRED_WORKER_DOCS = WORKER_DOC_CATALOG.filter(
  (d) => d.required
).map((d) => d.kind);

/** Look up copy for a given document kind regardless of catalogue. */
export function requirementForKind(
  kind: DocumentKind
): DocumentRequirement | undefined {
  return (
    INDIVIDUAL_DOC_CATALOG.find((d) => d.kind === kind) ??
    ORG_DOC_CATALOG.find((d) => d.kind === kind) ??
    WORKER_DOC_CATALOG.find((d) => d.kind === kind)
  );
}
