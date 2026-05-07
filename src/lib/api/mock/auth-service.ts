import type { AuthFoundationService } from "@/lib/api/contracts/auth";
import {
  accessStates,
  authRoutes,
  onboardingRoutes,
} from "@/config/auth-foundation";
import { authPrivacyFieldRules } from "@/config/privacy-matrix";
import type {
  AccountSetupSnapshot,
  AccessStatusSnapshot,
  AuthAttemptResult,
  DemoHandoffSnapshot,
  AuthFoundationSnapshot,
  LoginSnapshot,
  MfaChallengeSnapshot,
  OtpVerificationResult,
  PasswordRecoverySnapshot,
  PrivacyAccountSnapshot,
  ProviderOnboardingSnapshot,
  RoleOnboardingStartSnapshot,
  SessionRoleSnapshot,
  VerificationSnapshot,
  WorkerOnboardingSnapshot,
} from "@/types/auth";
import type { PortalRole } from "@/types/portal";

const foundationSnapshot: AuthFoundationSnapshot = {
  heading: "Auth and privacy foundation",
  summary:
    "The current auth foundation defines a login-first landing page, MFA-aware challenge routing, onboarding branches, approval states, and privacy field rules that future backend wiring can inherit.",
  authRoutes,
  onboardingRoutes,
  supportedAccessStates: accessStates,
  entryCards: [
    {
      title: "Sign in",
      description:
        "Primary login-first entry point for returning users regardless of provider or worker role.",
      href: authRoutes.authHome,
      tone: "highlight",
    },
    {
      title: "Create account",
      description:
        "Shared account setup before branching into company, individual, or worker onboarding.",
      href: authRoutes.register,
      tone: "default",
    },
    {
      title: "Continue as demo",
      description:
        "Separate route for seeded demo personas so internal review does not distort production auth behavior.",
      href: authRoutes.demoHome,
      tone: "default",
    },
  ],
  privacyHighlights: authPrivacyFieldRules.slice(0, 4),
};

const loginSnapshot: LoginSnapshot = {
  heading: "Sign in to Servygo Provider Web",
  summary:
    "Minimal mock login flow designed to swap cleanly to Clerk later.",
  formTitle: "Sign in",
  formDescription:
    "Use your email and password or continue with Google.",
  fields: [
    {
      key: "email",
      label: "Email address",
      type: "email",
      placeholder: "name@servygo.ca",
    },
    {
      key: "password",
      label: "Password",
      type: "password",
      placeholder: "Enter your password",
    },
  ],
  primaryActionLabel: "Sign in",
  methods: [
    {
      method: "password",
      title: "Email and password",
      description:
        "Primary returning-user path for providers and workers before MFA or account-state checks run.",
      actionLabel: "Sign in",
      tone: "primary",
    },
    {
      method: "google",
      title: "Continue with Google",
      description:
        "Mock social sign-in now feeds the same account-state and MFA routing model as password sign-in.",
      actionLabel: "Continue with Google",
      tone: "secondary",
    },
  ],
  helperLinks: [
    { href: authRoutes.forgotPassword, label: "Forgot password" },
    { href: authRoutes.register, label: "Create account" },
  ],
  trustPoints: [
    "Clerk-style minimal entry surface.",
    "OTP continues the mock happy path.",
    "Role switching stays inside the app shell.",
  ],
};

const mfaChallengeSnapshot: MfaChallengeSnapshot = {
  heading: "Verify the one-time passcode",
  summary:
    "This mock challenge represents the real OTP continuation step that follows login and can later be backed by a real delivery provider without changing the route structure.",
  challengeId: "mock-challenge-email-otp-001",
  deliveryMethod: "email-otp",
  maskedDestination: "jo***@servygo.ca",
  codeLength: 6,
  expirySeconds: 300,
  resendCooldownSeconds: 30,
  fallbackGuidance:
    "If the code does not arrive, resend after cooldown or return to sign-in and verify the account address.",
};

const sessionRoleSnapshot: SessionRoleSnapshot = {
  heading: "Choose the mock role experience",
  summary:
    "Authentication is complete in the mock flow. This temporary bridge exists only so internal reviewers can enter any provider or worker shell before backend claims are wired.",
  reason:
    "In production, role, organization association, and approval state will come from the authenticated session instead of this selector.",
  options: [
    {
      role: "provider-company",
      href: "/provider-company/overview",
      title: "Provider Company",
      description:
        "Enter the full management shell with team, earnings, compliance, and operations controls.",
      seedState: "Approved company operator with active workforce and earnings pressure.",
    },
    {
      role: "provider-individual",
      href: "/provider-individual/overview",
      title: "Provider Individual",
      description:
        "Enter the owner-operator shell with lighter controls and solo-provider constraints.",
      seedState: "Approved individual provider with live schedule and review-ready profile.",
    },
    {
      role: "worker",
      href: "/worker/overview",
      title: "Worker",
      description:
        "Enter the execution-focused shell with assignments, availability, and evidence tracking.",
      seedState: "Approved worker with active assignments and readiness history.",
    },
  ],
  removalNote:
    "Delete this route once backend session claims can resolve the destination directly after OTP verification.",
};

const passwordRecoverySnapshot: PasswordRecoverySnapshot = {
  heading: "Recover access without leaving the auth system",
  summary:
    "Password recovery should align with the same auth state machine as sign-in and MFA, so recovery does not become a side flow with different rules.",
  fields: [
    {
      key: "email",
      label: "Email address",
      type: "email",
      placeholder: "name@servygo.ca",
      helper: "Recovery begins with the same account identifier used for sign-in.",
    },
  ],
  primaryActionLabel: "Send recovery code",
  states: [
    {
      title: "Recovery code sent",
      description:
        "The provider can continue into a reset verification step without leaving the auth route family.",
      actionLabel: "Continue to verify reset code",
      tone: "success",
    },
    {
      title: "Recovery pending",
      description:
        "If delivery is delayed, the auth service should preserve cooldown and resend rules instead of duplicating them in page logic.",
      actionLabel: "Wait for cooldown",
      tone: "warning",
    },
  ],
};

const verificationSnapshot: VerificationSnapshot = {
  heading: "Verify account and continue the right flow",
  summary:
    "Verification should still route users back into onboarding, status, or sign-in based on account state rather than living as a disconnected code entry page.",
  fields: [
    {
      key: "email",
      label: "Email address",
      type: "email",
      placeholder: "name@servygo.ca",
      helper: "Used to match the verification request with the correct account state.",
    },
    {
      key: "verification-code",
      label: "Verification code",
      type: "text",
      placeholder: "Enter code",
      helper: "This route should later support resend, expired-link, and recovery alignment.",
    },
  ],
  primaryActionLabel: "Confirm verification",
  states: [
    {
      title: "Email verified",
      description:
        "The next destination should be resolved by onboarding and approval state instead of a hardcoded post-verify page.",
      actionLabel: "Resolve destination",
      tone: "success",
    },
    {
      title: "Verification expired",
      description:
        "Expired or already-used verification attempts should remain in auth and offer resend or recovery next steps.",
      actionLabel: "Resend verification",
      tone: "blocked",
    },
  ],
};

const passwordSignInResult: AuthAttemptResult = {
  method: "password",
  status: "mfa-required",
  title: "MFA required",
  description:
    "Password verification succeeded, but the account still needs OTP verification before destination routing completes.",
  nextRoute: authRoutes.otp,
};

const googleSignInResult: AuthAttemptResult = {
  method: "google",
  status: "mfa-required",
  title: "Google sign-in accepted",
  description:
    "Social sign-in completed, and the mock flow now routes through the same OTP challenge used for higher-assurance access.",
  nextRoute: authRoutes.otp,
};

const accountSetupSnapshot: AccountSetupSnapshot = {
  heading: "Base account setup",
  summary:
    "Phase 9 creates the shared account layer used by every provider and worker before role-specific onboarding begins.",
  fields: [
    {
      key: "email",
      label: "Email",
      type: "email",
      placeholder: "name@servygo.ca",
      helper: "Used for sign-in, verification, and account recovery.",
      privacyKey: "email",
    },
    {
      key: "password",
      label: "Password",
      type: "password",
      placeholder: "Create a password",
      helper: "Shared auth credential for every role path.",
      privacyKey: "consent-records",
    },
    {
      key: "phone",
      label: "Phone number",
      type: "tel",
      placeholder: "+1 (555) 000-0000",
      helper: "Supports onboarding identity checks and urgent operational contact.",
      privacyKey: "phone",
    },
    {
      key: "legal-name",
      label: "Legal or account holder name",
      type: "text",
      placeholder: "Enter full name",
      helper: "Matches account identity with documents and later payout flows.",
      privacyKey: "legal-name",
    },
  ],
  consentChecklist: [
    "Terms of service acceptance is explicit and versioned.",
    "Privacy acknowledgement is captured before account creation.",
    "Collection is limited to shared account setup fields needed by all roles.",
  ],
};

const onboardingStartSnapshots: Record<PortalRole, RoleOnboardingStartSnapshot> = {
  "provider-company": {
    role: "provider-company",
    heading: "Company onboarding starts with operating identity.",
    summary:
      "This role path will continue into business identity, service area, staffing baseline, and review-ready setup.",
    steps: [
      {
        title: "Confirm company identity",
        detail: "Capture business name, contact owner, and operating footprint.",
      },
      {
        title: "Set service model",
        detail: "Define categories, coverage, and workforce baseline.",
      },
      {
        title: "Prepare review state",
        detail: "Queue document, payout, and compliance requirements for later phases.",
      },
    ],
    checklist: [
      "Business identity details",
      "Service region and operating categories",
      "Review-ready compliance and payout placeholders",
    ],
  },
  "provider-individual": {
    role: "provider-individual",
    heading: "Individual onboarding stays lighter but still review-ready.",
    summary:
      "This path will continue into solo-provider identity, service categories, area, and readiness flows without company-management overhead.",
    steps: [
      {
        title: "Confirm personal operating profile",
        detail: "Capture legal identity and how the provider operates in market.",
      },
      {
        title: "Define service footprint",
        detail: "Set service categories, area, and base availability.",
      },
      {
        title: "Prepare approval state",
        detail: "Stage verification and payout placeholders for later phases.",
      },
    ],
    checklist: [
      "Personal operating identity",
      "Service categories and area",
      "Verification and payout readiness placeholders",
    ],
  },
  worker: {
    role: "worker",
    heading: "Worker onboarding begins with readiness and association state.",
    summary:
      "This path will support invite acceptance or self-start worker setup, then move into skills, availability, and approval states.",
    steps: [
      {
        title: "Confirm worker account path",
        detail: "Differentiate invited workers from independent applicants.",
      },
      {
        title: "Set readiness baseline",
        detail: "Capture skill categories, availability, and provider association.",
      },
      {
        title: "Prepare review and acceptance state",
        detail: "Queue verification and operational approval requirements.",
      },
    ],
    checklist: [
      "Invite or self-start context",
      "Skills and availability starter profile",
      "Review-state placeholders for documents and acceptance",
    ],
  },
};

const providerOnboardingSnapshots: Record<
  Extract<PortalRole, "provider-company" | "provider-individual">,
  ProviderOnboardingSnapshot
> = {
  "provider-company": {
    role: "provider-company",
    heading: "Company onboarding is built around operations readiness.",
    summary:
      "Phase 11 turns the company provider path into a real onboarding workspace covering business identity, service footprint, staffing baseline, and review-ready submission.",
    sections: [
      {
        title: "Company identity",
        description:
          "Capture the operating entity and the accountable primary contact for the provider account.",
        fields: [
          {
            label: "Company legal name",
            placeholder: "Servygo Home Services Ltd.",
            helper: "Used for review, payout setup, and future document matching.",
          },
          {
            label: "Operating or display name",
            placeholder: "Servygo North Shore",
            helper: "Shown across customer-facing and internal coordination flows.",
          },
          {
            label: "Primary operations contact",
            placeholder: "Jordan Lee, Operations Lead",
            helper: "Owns onboarding corrections and review communication.",
          },
        ],
      },
      {
        title: "Service footprint",
        description:
          "Define where the company operates and what service categories are offered.",
        fields: [
          {
            label: "Primary service region",
            placeholder: "Vancouver, Burnaby, Richmond",
            helper: "Supports market setup, dispatch, and future region gating.",
          },
          {
            label: "Service categories",
            placeholder: "Residential cleaning, post-renovation, move-in / move-out",
            helper: "Used to scope jobs, staffing, and compliance expectations.",
          },
          {
            label: "Operating hours baseline",
            placeholder: "Mon-Sat, 8:00-19:00",
            helper: "Feeds later schedule and availability experiences.",
          },
        ],
      },
      {
        title: "Workforce and payout readiness",
        description:
          "Capture the initial team baseline and the requirements that must be reviewed before approval.",
        fields: [
          {
            label: "Active worker baseline",
            placeholder: "12 workers expected at launch",
            helper: "Supports staffing, team readiness, and review workload expectations.",
          },
          {
            label: "Business verification documents",
            placeholder: "Insurance, business registration, operating certifications",
            helper: "Queued here so later phases can add upload and correction flows.",
          },
          {
            label: "Payout setup owner",
            placeholder: "Finance lead or settlement contact",
            helper: "Used to prepare the later payout and settlement workflow.",
          },
        ],
      },
    ],
    readinessChecklist: [
      "Business identity and accountable contact are captured.",
      "Coverage area and service categories are scoped for launch.",
      "Team and payout readiness requirements are queued for review.",
    ],
    submitState: {
      label: "Submit for company review",
      note: "After submission, the next phases will route company providers into pending-review or needs-action states.",
      tone: "warning",
    },
  },
  "provider-individual": {
    role: "provider-individual",
    heading: "Individual onboarding stays lighter and self-operated.",
    summary:
      "Phase 12 gives solo providers a distinct onboarding workspace focused on personal operating readiness, service footprint, and later approval submission.",
    sections: [
      {
        title: "Provider identity",
        description:
          "Capture the personal operating profile used for verification and account review.",
        fields: [
          {
            label: "Legal name",
            placeholder: "Jordan Lee",
            helper: "Matches identity and later payout verification records.",
          },
          {
            label: "Operating name",
            placeholder: "Jordan Home Care",
            helper: "Optional display identity for customer-facing scheduling later.",
          },
          {
            label: "Primary contact number",
            placeholder: "+1 (555) 000-0000",
            helper: "Supports operational contact and future verification flows.",
          },
        ],
      },
      {
        title: "Service setup",
        description:
          "Define what the individual provider does, where they operate, and how availability begins.",
        fields: [
          {
            label: "Service categories",
            placeholder: "Deep cleaning, recurring cleaning, move-out cleaning",
            helper: "Used later for marketplace fit and assignment eligibility.",
          },
          {
            label: "Service area",
            placeholder: "North Vancouver and West Vancouver",
            helper: "Keeps operations and review scoped to the actual market footprint.",
          },
          {
            label: "Baseline availability",
            placeholder: "Weekdays 9:00-17:00, Saturdays 10:00-15:00",
            helper: "Feeds later schedule and booking controls.",
          },
        ],
      },
      {
        title: "Verification and payout readiness",
        description:
          "Prepare the individual provider for the later review and settlement flows.",
        fields: [
          {
            label: "Identity and service documents",
            placeholder: "Government ID, service certification, insurance",
            helper: "Queued now so later phases can attach uploads and resubmission states.",
          },
          {
            label: "Preferred payout profile",
            placeholder: "Individual account settlement details",
            helper: "Provides the seam for later payout setup experiences.",
          },
        ],
      },
    ],
    readinessChecklist: [
      "Personal operating profile is defined.",
      "Service area and categories are ready for review.",
      "Verification and payout prerequisites are staged before submission.",
    ],
    submitState: {
      label: "Submit for individual review",
      note: "Later phases will turn this into pending-review, approved, or resubmission states for solo providers.",
      tone: "success",
    },
  },
};

const workerOnboardingSnapshot: WorkerOnboardingSnapshot = {
  role: "worker",
  heading: "Worker onboarding focuses on readiness, association, and acceptance.",
  summary:
    "Phase 13 turns the worker branch into a real mock workspace covering invite context, provider association, skill readiness, availability, and review submission.",
  sections: [
    {
      title: "Worker account path",
      description:
        "Identify whether this worker is accepting an invite or starting independently.",
      fields: [
        {
          label: "Worker account path",
          placeholder: "Invited by Servygo North Shore",
          helper: "Keeps invite acceptance distinct from independent worker application flows.",
        },
        {
          label: "Associated provider or company",
          placeholder: "Servygo North Shore",
          helper: "Links the worker to the operating company or later approval queue.",
        },
      ],
    },
    {
      title: "Readiness profile",
      description:
        "Capture the baseline skills and operational readiness needed before jobs can be assigned.",
      fields: [
        {
          label: "Primary service skills",
          placeholder: "Residential cleaning, turnover cleaning, laundry reset",
          helper: "Used later for assignment matching and training expectations.",
        },
        {
          label: "Availability baseline",
          placeholder: "Weekdays 8:00-16:00, Saturdays on request",
          helper: "Feeds later schedule and dispatch coordination.",
        },
        {
          label: "Travel or service region",
          placeholder: "North Vancouver and surrounding zones",
          helper: "Scopes operational eligibility and later route planning.",
        },
      ],
    },
    {
      title: "Verification and acceptance readiness",
      description:
        "Prepare worker identity and operational review requirements before approval.",
      fields: [
        {
          label: "Worker identity documents",
          placeholder: "Government ID, certifications, work eligibility documents",
          helper: "Queued here so later phases can add upload, expiry, and resubmission states.",
        },
        {
          label: "Acceptance notes",
          placeholder: "Availability confirmed, start date pending manager review",
          helper: "Captures the final acceptance context before worker activation.",
        },
      ],
    },
  ],
  readinessChecklist: [
    "Invite or self-start path is captured.",
    "Skills, availability, and coverage are defined.",
    "Verification and acceptance prerequisites are staged for review.",
  ],
  submitState: {
    label: "Submit worker onboarding for review",
    note: "Later phases will route workers into invited, pending-review, approved, or needs-action states based on review outcome.",
    tone: "warning",
  },
};

const accessStatusSnapshot: AccessStatusSnapshot = {
  heading: "Access and account status states",
  summary:
    "Phase 14 gives the auth system a concrete destination for users who are verified, pending, rejected, invited, or suspended, instead of leaving those routes abstract.",
  cards: [
    {
      state: "email-unverified",
      title: "Email verification required",
      description:
        "The account exists, but verification must complete before registration or onboarding can continue.",
      nextStep: "Return to the verification route and confirm the account email.",
      tone: "warning",
    },
    {
      state: "registration-in-progress",
      title: "Registration in progress",
      description:
        "The shared account layer is complete, but onboarding details are not finished for the selected role.",
      nextStep: "Resume the correct onboarding branch and complete the remaining setup sections.",
      tone: "warning",
    },
    {
      state: "pending-review",
      title: "Pending review",
      description:
        "Submitted onboarding is waiting for approval before the account can enter the operational shell.",
      nextStep: "Monitor review status and respond to any requested corrections.",
      tone: "warning",
    },
    {
      state: "rejected-needs-resubmission",
      title: "Needs resubmission",
      description:
        "Review found missing or mismatched onboarding information that must be corrected.",
      nextStep: "Update the requested fields or documents, then resubmit for review.",
      tone: "blocked",
    },
    {
      state: "invited-pending-acceptance",
      title: "Invite pending acceptance",
      description:
        "The worker account was invited but has not finished the acceptance or readiness steps.",
      nextStep: "Complete invite acceptance and finish the worker readiness flow.",
      tone: "warning",
    },
    {
      state: "approved",
      title: "Approved and ready",
      description:
        "The account has satisfied onboarding requirements and can be routed into the role-specific shell.",
      nextStep: "Continue into the overview route for the approved role.",
      tone: "success",
    },
    {
      state: "suspended",
      title: "Access suspended",
      description:
        "The account is temporarily blocked from entering the operational shell.",
      nextStep: "Review the suspension reason and resolve the required compliance or operational action.",
      tone: "blocked",
    },
  ],
};

const privacyAccountSnapshots: Record<PortalRole, PrivacyAccountSnapshot> = {
  "provider-company": {
    heading: "Consent, privacy, and account rights",
    summary:
      "Phase 15 makes privacy visible inside the product with consent history, profile review, request placeholders, and notification controls that are ready for real API wiring later.",
    consentHistory: [
      {
        label: "Terms of service",
        version: "v2.4",
        capturedAt: "2026-04-16 10:42 PST",
        source: "Shared account setup",
        status: "active",
      },
      {
        label: "Privacy acknowledgement",
        version: "v1.8",
        capturedAt: "2026-04-16 10:43 PST",
        source: "Shared account setup",
        status: "active",
      },
      {
        label: "Operational contact updates",
        version: "v1.3",
        capturedAt: "2026-03-09 09:10 PST",
        source: "Company onboarding",
        status: "superseded",
      },
    ],
    profileReviewFields: [
      {
        label: "Primary operations contact",
        value: "Jordan Lee, Operations Lead",
        state: "verified",
      },
      {
        label: "Business legal name",
        value: "Servygo Home Services Ltd.",
        state: "review",
      },
      {
        label: "Urgent contact number",
        value: "+1 (555) 000-0000",
        state: "needs-update",
      },
    ],
    accountRightsActions: [
      {
        title: "Review or correct profile data",
        description:
          "Surface the fields a provider can confirm directly and flag changes that require manual review.",
        actionLabel: "Open correction queue",
        status: "available",
      },
      {
        title: "Request account data export",
        description:
          "Placeholder seam for generating a structured export request and audit record.",
        actionLabel: "Create export request",
        status: "review",
      },
      {
        title: "Request account deactivation or deletion",
        description:
          "Separate destructive account closure from operational suspension so real services can add approvals later.",
        actionLabel: "Start closure review",
        status: "destructive",
      },
    ],
    notificationPreferences: [
      {
        channel: "Critical account and compliance notices",
        description: "Required updates for review decisions, suspensions, and policy changes.",
        state: "required",
      },
      {
        channel: "Operational dispatch and team alerts",
        description: "Scheduling changes, assignment conflicts, and urgent worker coverage events.",
        state: "enabled",
      },
      {
        channel: "Product updates and feature announcements",
        description: "Optional education and release communications kept separate from required notices.",
        state: "optional",
      },
    ],
    retentionNotes: [
      "Consent records should remain versioned and auditable even if UI copy changes later.",
      "Export, correction, and closure requests should create ticketable events rather than mutate records directly in the page.",
      "Retention windows should stay rule-driven in the service layer so GDPR expansion later does not require route redesign.",
    ],
  },
  "provider-individual": {
    heading: "Consent, privacy, and account rights",
    summary:
      "Phase 15 adds the same privacy foundation for solo providers while keeping the language lighter and easier to implement.",
    consentHistory: [
      {
        label: "Terms of service",
        version: "v2.4",
        capturedAt: "2026-04-14 08:18 PST",
        source: "Shared account setup",
        status: "active",
      },
      {
        label: "Privacy acknowledgement",
        version: "v1.8",
        capturedAt: "2026-04-14 08:18 PST",
        source: "Shared account setup",
        status: "active",
      },
    ],
    profileReviewFields: [
      {
        label: "Legal name",
        value: "Jordan Lee",
        state: "verified",
      },
      {
        label: "Service area",
        value: "North Vancouver and West Vancouver",
        state: "review",
      },
      {
        label: "Payout contact email",
        value: "jordan@servygo.ca",
        state: "needs-update",
      },
    ],
    accountRightsActions: [
      {
        title: "Review or correct account profile",
        description:
          "Lets the provider validate identity and service-area data before operational review depends on it.",
        actionLabel: "Review account data",
        status: "available",
      },
      {
        title: "Request account data export",
        description:
          "Placeholder seam for downloadable account and onboarding data later.",
        actionLabel: "Create export request",
        status: "review",
      },
      {
        title: "Request deactivation or deletion",
        description:
          "Keeps closure requests explicit and separate from temporary review holds.",
        actionLabel: "Start closure review",
        status: "destructive",
      },
    ],
    notificationPreferences: [
      {
        channel: "Critical account and compliance notices",
        description: "Required messages about verification, review, and account risk.",
        state: "required",
      },
      {
        channel: "Job and schedule alerts",
        description: "Availability conflicts, assignment reminders, and urgent timing changes.",
        state: "enabled",
      },
      {
        channel: "Product updates and education",
        description: "Optional guidance and release communication.",
        state: "optional",
      },
    ],
    retentionNotes: [
      "Correction requests should preserve previous submitted values for auditability.",
      "Export requests should assemble data through service contracts, not page-local state.",
      "Closure actions should leave room for future retention exceptions and legal hold rules.",
    ],
  },
  worker: {
    heading: "Consent, privacy, and account rights",
    summary:
      "Phase 15 also covers the worker path so readiness, invite acceptance, and privacy controls do not diverge from provider experiences.",
    consentHistory: [
      {
        label: "Terms of service",
        version: "v2.4",
        capturedAt: "2026-04-12 14:10 PST",
        source: "Shared account setup",
        status: "active",
      },
      {
        label: "Privacy acknowledgement",
        version: "v1.8",
        capturedAt: "2026-04-12 14:10 PST",
        source: "Shared account setup",
        status: "active",
      },
      {
        label: "Worker invite acceptance",
        version: "v1.1",
        capturedAt: "2026-04-13 08:25 PST",
        source: "Worker onboarding",
        status: "active",
      },
    ],
    profileReviewFields: [
      {
        label: "Worker identity",
        value: "Jordan Lee",
        state: "verified",
      },
      {
        label: "Associated provider",
        value: "Servygo North Shore",
        state: "review",
      },
      {
        label: "Emergency contact number",
        value: "+1 (555) 000-0000",
        state: "needs-update",
      },
    ],
    accountRightsActions: [
      {
        title: "Review or correct worker profile",
        description:
          "Makes invite-linked identity and readiness data visible before approval depends on it.",
        actionLabel: "Review worker data",
        status: "available",
      },
      {
        title: "Request account data export",
        description:
          "Placeholder seam for worker-facing export and audit generation later.",
        actionLabel: "Create export request",
        status: "review",
      },
      {
        title: "Request deactivation or deletion",
        description:
          "Supports explicit account closure later without conflating it with manager-driven suspension.",
        actionLabel: "Start closure review",
        status: "destructive",
      },
    ],
    notificationPreferences: [
      {
        channel: "Critical account and compliance notices",
        description: "Required updates for review outcomes, suspensions, or policy changes.",
        state: "required",
      },
      {
        channel: "Assignment and schedule alerts",
        description: "Arrival reminders, reassignment changes, and availability conflicts.",
        state: "enabled",
      },
      {
        channel: "Training and product updates",
        description: "Optional improvement guidance and product education.",
        state: "optional",
      },
    ],
    retentionNotes: [
      "Worker correction flows should preserve invite and approval history instead of overwriting it silently.",
      "Export and deletion requests should feed auditable request queues in the real implementation.",
      "Account-rights seams should stay role-aware while sharing one contract for future real auth services.",
    ],
  },
};

const demoHandoffSnapshot: DemoHandoffSnapshot = {
  heading: "Demo separation and auth handoff",
  summary:
    "Phase 16 keeps demos fast without weakening the real auth story. Seeded personas live here, while sign-in and onboarding remain the actual user entry path.",
  personas: [
    {
      href: "/provider-company/overview",
      title: "Provider Company",
      text: "Full operational shell with team, compliance, and earnings visibility.",
      seedState: "Approved company operator with active workforce and payout hold risk.",
    },
    {
      href: "/provider-individual/overview",
      title: "Provider Individual",
      text: "Owner-operator workspace with a lighter shell and solo-provider constraints.",
      seedState: "Approved individual provider with review-ready identity and earnings activity.",
    },
    {
      href: "/worker/overview",
      title: "Worker",
      text: "Focused field execution view with reduced permissions and assignment-first workflows.",
      seedState: "Approved worker with active schedule, assigned jobs, and readiness history.",
    },
  ],
  boundaryNotes: [
    "Use `/` for real sign-in, registration discovery, recovery, and MFA-aware auth entry.",
    "Use `/demo` only for seeded walkthroughs, stakeholder review, and local QA shortcuts.",
    "Keep demo personas mocked behind the auth service seam so replacement with sandbox sessions stays contained.",
  ],
  handoffSteps: [
    {
      title: "Swap the auth adapter, not the routes",
      detail:
        "Preserve page structure and replace methods in `src/lib/api/mock/auth-service.ts` with real session, consent, and onboarding calls.",
    },
    {
      title: "Keep state objects stable",
      detail:
        "Map backend responses into the existing auth, onboarding, privacy, and demo snapshot shapes before touching presentation components.",
    },
    {
      title: "Route demo separately in production",
      detail:
        "Gate or hide `/demo` outside internal environments, but leave the route family isolated so demo logic never leaks into real auth decisions.",
    },
  ],
};

export const authFoundationService: AuthFoundationService = {
  async getFoundationSnapshot() {
    return foundationSnapshot;
  },
  async getLoginSnapshot() {
    return loginSnapshot;
  },
  async signInWithPassword() {
    return passwordSignInResult;
  },
  async signInWithGoogle() {
    return googleSignInResult;
  },
  async getMfaChallengeSnapshot() {
    return mfaChallengeSnapshot;
  },
  async startMfaChallenge() {
    return mfaChallengeSnapshot;
  },
  async verifyOtp({ code }) {
    if (code === "123456") {
      return {
        status: "verified",
        title: "OTP accepted",
        description:
          "The challenge is complete and the session can continue into the authenticated shell.",
        nextRoute: "/provider-company/overview",
      } satisfies OtpVerificationResult;
    }

    if (code === "000000") {
      return {
        status: "expired-code",
        title: "Code expired",
        description:
          "The one-time passcode expired before verification. Request a new code and try again.",
      } satisfies OtpVerificationResult;
    }

    if (code === "999999") {
      return {
        status: "too-many-attempts",
        title: "Too many attempts",
        description:
          "This mock challenge is locked for safety after repeated failed attempts. Return to sign-in to restart the flow.",
      } satisfies OtpVerificationResult;
    }

    return {
      status: "invalid-code",
      title: "Invalid code",
      description:
        "The entered OTP does not match the active challenge. Check the code and try again.",
    } satisfies OtpVerificationResult;
  },
  async resendOtp() {
    return mfaChallengeSnapshot;
  },
  async getSessionRoleSnapshot() {
    return sessionRoleSnapshot;
  },
  async getPasswordRecoverySnapshot() {
    return passwordRecoverySnapshot;
  },
  async getVerificationSnapshot() {
    return verificationSnapshot;
  },
  async getAccountSetupSnapshot() {
    return accountSetupSnapshot;
  },
  async getRoleOnboardingStartSnapshot(role) {
    return onboardingStartSnapshots[role];
  },
  async getProviderOnboardingSnapshot(role) {
    return providerOnboardingSnapshots[role];
  },
  async getWorkerOnboardingSnapshot() {
    return workerOnboardingSnapshot;
  },
  async getAccessStatusSnapshot() {
    return accessStatusSnapshot;
  },
  async getPrivacyAccountSnapshot(role) {
    return privacyAccountSnapshots[role];
  },
  async getDemoHandoffSnapshot() {
    return demoHandoffSnapshot;
  },
};

export async function getAuthFoundationSnapshot() {
  return authFoundationService.getFoundationSnapshot();
}

export async function getLoginSnapshot() {
  return authFoundationService.getLoginSnapshot();
}

export async function signInWithPassword(input: {
  email: string;
  password: string;
}) {
  return authFoundationService.signInWithPassword(input);
}

export async function signInWithGoogle(input?: { emailHint?: string }) {
  return authFoundationService.signInWithGoogle(input);
}

export async function getMfaChallengeSnapshot() {
  return authFoundationService.getMfaChallengeSnapshot();
}

export async function startMfaChallenge(input?: { channel?: "email-otp" }) {
  return authFoundationService.startMfaChallenge(input);
}

export async function verifyOtp(input: { challengeId: string; code: string }) {
  return authFoundationService.verifyOtp(input);
}

export async function resendOtp(input: { challengeId: string }) {
  return authFoundationService.resendOtp(input);
}

export async function getSessionRoleSnapshot() {
  return authFoundationService.getSessionRoleSnapshot();
}

export async function getPasswordRecoverySnapshot() {
  return authFoundationService.getPasswordRecoverySnapshot();
}

export async function getVerificationSnapshot() {
  return authFoundationService.getVerificationSnapshot();
}

export async function getAccountSetupSnapshot() {
  return authFoundationService.getAccountSetupSnapshot();
}

export async function getRoleOnboardingStartSnapshot(role: PortalRole) {
  return authFoundationService.getRoleOnboardingStartSnapshot(role);
}

export async function getProviderOnboardingSnapshot(
  role: Extract<PortalRole, "provider-company" | "provider-individual">,
) {
  return authFoundationService.getProviderOnboardingSnapshot(role);
}

export async function getWorkerOnboardingSnapshot() {
  return authFoundationService.getWorkerOnboardingSnapshot();
}

export async function getAccessStatusSnapshot() {
  return authFoundationService.getAccessStatusSnapshot();
}

export async function getPrivacyAccountSnapshot(role: PortalRole) {
  return authFoundationService.getPrivacyAccountSnapshot(role);
}

export async function getDemoHandoffSnapshot() {
  return authFoundationService.getDemoHandoffSnapshot();
}
