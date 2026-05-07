/**
 * Servygo Provider — identity model.
 *
 * There are three personas in the provider portal:
 *
 *  1. Individual Provider  (solo contractor — no organisation, no workers)
 *  2. Company Provider     (owner/admin of an organisation that employs workers)
 *  3. Worker               (invited by a Company Provider — cannot self-register)
 *
 * A single account is tied to exactly one persona at a time. Company admins
 * who want to also complete jobs themselves can simulate that via the
 * PersonaSwitcher (dev-only) — production will branch on `persona`.
 */

export type ProviderPersona = "individual" | "company" | "worker";

export type ServiceCategory =
  | "cleaning"
  | "lawn"
  | "detailing"
  | "hauling"
  | "handyman"
  | "other";

/**
 * Org-level summary the Company Provider sees on their header / dashboard.
 * Also attached to Worker sessions so the Worker knows which org they belong
 * to and can deep-link into org-scoped pages (e.g. team schedule).
 */
export type OrganizationSummary = {
  id: string;
  legalName: string;
  displayName: string;
  /** Company logo (square). Falls back to initials if null. */
  logoUrl?: string | null;
  /** Which service categories the org is approved to operate in. */
  categories: ServiceCategory[];
  /** ISO region codes or municipality labels. */
  territories: string[];
  verificationStatus: "pending" | "verified" | "flagged";
  subscriptionTier: "starter" | "growth" | "scale";
};

/**
 * Lifecycle state that decides whether a provider can actually take work.
 *
 * - `onboarding`          — still inside the wizard (before final submit).
 * - `pending-verification`— wizard submitted; awaiting Servygo admin doc review.
 * - `active`              — admin approved; jobs + payouts unlocked.
 * - `rejected`            — admin flagged the submission; user needs to
 *                           resubmit (see `activationNote` for the reason).
 * - `suspended`           — previously active, paused by admin.
 *
 * A freshly-verified user always lands on `pending-verification` — the
 * requirement from day one is that every account is "inactive" until an
 * admin signs off on their documents.
 */
export type ActivationStatus =
  | "onboarding"
  | "pending-verification"
  | "active"
  | "rejected"
  | "suspended";

export type AuthUser = {
  id: string;
  persona: ProviderPersona;

  /* Identity */
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;

  /* Onboarding status */
  onboardingComplete: boolean;
  /** Which step of the wizard the user last completed (for resume). */
  onboardingStep?: string;
  /** When the final review step was submitted (ISO). */
  onboardingSubmittedAt?: string;

  /**
   * Gate for operational capability. Set to `pending-verification` by
   * `completeOnboarding()`; admin review flips to `active` / `rejected`.
   * A `workerActive` flag continues to exist per-worker for the
   * org admin's own activation toggles; this is the platform-level gate.
   */
  activationStatus?: ActivationStatus;
  /** Admin note shown alongside rejected / suspended status. */
  activationNote?: string;

  /* Persona-specific context */
  organization?: OrganizationSummary;

  /** Worker-only: their role within the organisation (e.g. "Lead cleaner"). */
  workerTitle?: string;
  /** Worker-only: whether the Company Provider has marked them active. */
  workerActive?: boolean;

  /* Operational state surfaced in the UI */
  shiftActive?: boolean;
  ratingAverage?: number;
  ratingCount?: number;

  createdAt: string;
};

export type AuthSession = {
  user: AuthUser;
  issuedAt: number;
  expiresAt: number;
};

export type OtpChannel = "email" | "sms";
export type OtpPurpose = "login" | "register" | "reset" | "social" | "invite";

export type OtpChallenge = {
  id: string;
  channel: OtpChannel;
  destination: string;
  purpose: OtpPurpose;
  issuedAt: number;
  /** Persona being created (only present when `purpose === 'register' | 'invite'`). */
  persona?: ProviderPersona;
  /**
   * Snapshot of the account about to be created — gathered on the registration
   * form before the OTP is sent, hydrated into the final user on verify.
   */
  bootstrap?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    persona: ProviderPersona;
    /** Only present on `invite` flows: the token from the worker invite link. */
    inviteToken?: string;
    /** Only present on company registrations. */
    organizationName?: string;
  };
};

/** A worker invite as it's represented in our mock directory. */
export type WorkerInvite = {
  token: string;
  organizationId: string;
  organizationName: string;
  invitedEmail: string;
  invitedPhone?: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  /** Mock: cleaning, lawn, … shown on invite UX. */
  coverageNote?: string;
  welcomeNote?: string;
  status: "pending" | "accepted" | "revoked" | "expired";
  expiresAt: string;
  createdBy: string; // user id of the admin who invited
  createdAt: string;
  /** Mock reminder timestamp for pending invites table. */
  lastNudgedAt?: string;
};
