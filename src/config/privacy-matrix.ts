import type { PrivacyFieldRule } from "@/types/auth";

export const authPrivacyFieldRules: PrivacyFieldRule[] = [
  {
    key: "email",
    label: "Email address",
    roles: ["provider-company", "provider-individual", "worker"],
    classification: "contact",
    required: true,
    purpose: "Used for sign-in, account recovery, verification, and critical product notices.",
    pipedaRationale:
      "Necessary to provide account access and communicate important service events in plain language.",
    gdprReadyNote:
      "Can later map to contract necessity for sign-in operations and explicit consent for optional communications.",
    userCanReview: true,
    userCanCorrect: true,
    retentionNote: "Retain while account is active and archive/deactivate according to account closure policy.",
  },
  {
    key: "phone",
    label: "Phone number",
    roles: ["provider-company", "provider-individual", "worker"],
    classification: "contact",
    required: true,
    purpose: "Used for onboarding identity checks, urgent operational contact, and future MFA readiness.",
    pipedaRationale:
      "Collected only where role workflows require operational contact or verification support.",
    gdprReadyNote:
      "Keep structured so MFA and lawful-basis mapping can be introduced later without changing field semantics.",
    userCanReview: true,
    userCanCorrect: true,
    retentionNote: "Retain while operational contact is required; support correction and deactivation workflows.",
  },
  {
    key: "legal-name",
    label: "Legal or account holder name",
    roles: ["provider-company", "provider-individual", "worker"],
    classification: "identity",
    required: true,
    purpose: "Used for account identity, review workflows, and matching submitted documents or payout records.",
    pipedaRationale:
      "Necessary to establish identity and support review/correction flows for regulated operational access.",
    gdprReadyNote:
      "Structure for future access, rectification, and export flows without changing downstream consumers.",
    userCanReview: true,
    userCanCorrect: true,
    retentionNote: "Retain through active account lifecycle and document correction/resubmission periods.",
  },
  {
    key: "company-name",
    label: "Company name",
    roles: ["provider-company"],
    classification: "business",
    required: true,
    purpose: "Used to establish the provider company identity and operating profile.",
    pipedaRationale:
      "Collected only for company providers and only where business identity is required for onboarding review.",
    gdprReadyNote:
      "Business identity can be kept distinct from personal-contact data for future rights and processor handling.",
    userCanReview: true,
    userCanCorrect: true,
    retentionNote: "Retain while the provider company account or review record remains active.",
  },
  {
    key: "service-area",
    label: "Service area and operating region",
    roles: ["provider-company", "provider-individual", "worker"],
    classification: "operations",
    required: true,
    purpose: "Used to scope onboarding, approvals, assignments, and market availability.",
    pipedaRationale:
      "Supports operational matching and should be limited to the minimum geographic precision needed.",
    gdprReadyNote:
      "Keep this data purpose-bound and minimised so future regional rules and transfer logic are easier to apply.",
    userCanReview: true,
    userCanCorrect: true,
    retentionNote: "Retain while onboarding or routing depends on market/coverage configuration.",
  },
  {
    key: "document-records",
    label: "Verification document metadata",
    roles: ["provider-company", "provider-individual", "worker"],
    classification: "compliance",
    required: true,
    purpose: "Tracks submitted compliance or identity documents and the resulting review state.",
    pipedaRationale:
      "Collected only where operational eligibility or compliance review requires it.",
    gdprReadyNote:
      "Keep storage and review state structured for future erasure, restriction, and retention-rule expansion.",
    userCanReview: true,
    userCanCorrect: true,
    retentionNote: "Apply document-specific retention rules and preserve only as long as compliance workflows require.",
  },
  {
    key: "consent-records",
    label: "Consent records",
    roles: ["provider-company", "provider-individual", "worker"],
    classification: "consent",
    required: true,
    purpose: "Stores agreement version, time of consent, and changes to privacy or onboarding acknowledgements.",
    pipedaRationale:
      "Supports accountability and demonstrates how consent was captured and updated.",
    gdprReadyNote:
      "Can later map to lawful-basis auditability and rights-request evidence without changing the service seam.",
    userCanReview: true,
    userCanCorrect: false,
    retentionNote: "Retain according to legal/accountability requirements even if product-facing settings change.",
  },
];
