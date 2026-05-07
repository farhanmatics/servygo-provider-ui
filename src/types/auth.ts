import type { PortalRole } from "@/types/portal";

export type AuthRouteKey =
  | "authHome"
  | "signIn"
  | "register"
  | "forgotPassword"
  | "verify"
  | "otp"
  | "mfa"
  | "sessionRole"
  | "demoHome"
  | "onboardingStatus";

export type OnboardingRouteKey =
  | "providerCompany"
  | "providerIndividual"
  | "worker";

export type AccessState =
  | "anonymous"
  | "authenticated"
  | "mfa-required"
  | "otp-sent"
  | "otp-verified"
  | "email-unverified"
  | "registration-in-progress"
  | "pending-review"
  | "approved"
  | "rejected-needs-resubmission"
  | "invited-pending-acceptance"
  | "suspended"
  | "auth-failed"
  | "password-reset-pending";

export type PrivacyClassification =
  | "identity"
  | "contact"
  | "business"
  | "compliance"
  | "consent"
  | "operations";

export type PrivacyFieldRule = {
  key: string;
  label: string;
  roles: PortalRole[];
  classification: PrivacyClassification;
  required: boolean;
  purpose: string;
  pipedaRationale: string;
  gdprReadyNote: string;
  userCanReview: boolean;
  userCanCorrect: boolean;
  retentionNote: string;
};

export type AccessProfile = {
  role?: PortalRole;
  accessState: AccessState;
  onboardingRoute?: string;
};

export type AuthEntryCard = {
  title: string;
  description: string;
  href: string;
  tone: "default" | "highlight";
};

export type AuthFoundationSnapshot = {
  heading: string;
  summary: string;
  authRoutes: Record<AuthRouteKey, string>;
  onboardingRoutes: Record<OnboardingRouteKey, string>;
  supportedAccessStates: AccessState[];
  entryCards: AuthEntryCard[];
  privacyHighlights: PrivacyFieldRule[];
};

export type LoginMethod = "password" | "google";

export type LoginMethodCard = {
  method: LoginMethod;
  title: string;
  description: string;
  actionLabel: string;
  tone: "primary" | "secondary";
};

export type LoginField = {
  key: string;
  label: string;
  type: "email" | "password" | "tel" | "text";
  placeholder: string;
  helper?: string;
};

export type LoginSnapshot = {
  heading: string;
  summary: string;
  formTitle: string;
  formDescription: string;
  fields: LoginField[];
  primaryActionLabel: string;
  methods: LoginMethodCard[];
  helperLinks: Array<{ href: string; label: string }>;
  trustPoints: string[];
};

export type AuthAttemptStatus =
  | "invalid-credentials"
  | "mfa-required"
  | "email-unverified"
  | "registration-in-progress"
  | "pending-review"
  | "approved"
  | "suspended";

export type AuthAttemptResult = {
  method: LoginMethod;
  status: AuthAttemptStatus;
  title: string;
  description: string;
  nextRoute: string;
};

export type MfaChallengeSnapshot = {
  heading: string;
  summary: string;
  challengeId: string;
  deliveryMethod: "email-otp";
  maskedDestination: string;
  codeLength: number;
  expirySeconds: number;
  resendCooldownSeconds: number;
  fallbackGuidance: string;
};

export type OtpVerificationResult = {
  status: "verified" | "invalid-code" | "expired-code" | "too-many-attempts";
  title: string;
  description: string;
  nextRoute?: string;
};

export type SessionRoleOption = {
  role: PortalRole;
  href: string;
  title: string;
  description: string;
  seedState: string;
};

export type SessionRoleSnapshot = {
  heading: string;
  summary: string;
  reason: string;
  options: SessionRoleOption[];
  removalNote: string;
};

export type RecoveryStateCard = {
  title: string;
  description: string;
  actionLabel: string;
  tone: "default" | "warning" | "blocked" | "success";
};

export type PasswordRecoverySnapshot = {
  heading: string;
  summary: string;
  fields: LoginField[];
  primaryActionLabel: string;
  states: RecoveryStateCard[];
};

export type VerificationSnapshot = {
  heading: string;
  summary: string;
  fields: LoginField[];
  primaryActionLabel: string;
  states: RecoveryStateCard[];
};

export type AccountSetupField = {
  key: string;
  label: string;
  type: "email" | "password" | "tel" | "text";
  placeholder: string;
  helper: string;
  privacyKey: string;
};

export type AccountSetupSnapshot = {
  heading: string;
  summary: string;
  fields: AccountSetupField[];
  consentChecklist: string[];
};

export type OnboardingStep = {
  title: string;
  detail: string;
};

export type RoleOnboardingStartSnapshot = {
  role: PortalRole;
  heading: string;
  summary: string;
  steps: OnboardingStep[];
  checklist: string[];
};

export type OnboardingField = {
  label: string;
  placeholder: string;
  helper: string;
};

export type OnboardingSection = {
  title: string;
  description: string;
  fields: OnboardingField[];
};

export type SubmitState = {
  label: string;
  note: string;
  tone: "warning" | "success";
};

export type ProviderOnboardingSnapshot = {
  role: Extract<PortalRole, "provider-company" | "provider-individual">;
  heading: string;
  summary: string;
  sections: OnboardingSection[];
  readinessChecklist: string[];
  submitState: SubmitState;
};

export type WorkerOnboardingSnapshot = {
  role: "worker";
  heading: string;
  summary: string;
  sections: OnboardingSection[];
  readinessChecklist: string[];
  submitState: SubmitState;
};

export type AccessStateCard = {
  state: Exclude<AccessState, "anonymous" | "authenticated">;
  title: string;
  description: string;
  nextStep: string;
  tone: "warning" | "blocked" | "success";
};

export type AccessStatusSnapshot = {
  heading: string;
  summary: string;
  cards: AccessStateCard[];
};

export type ConsentHistoryItem = {
  label: string;
  version: string;
  capturedAt: string;
  source: string;
  status: "active" | "superseded";
};

export type AccountRightsAction = {
  title: string;
  description: string;
  actionLabel: string;
  status: "available" | "review" | "destructive";
};

export type NotificationPreference = {
  channel: string;
  description: string;
  state: "enabled" | "optional" | "required";
};

export type ProfileReviewField = {
  label: string;
  value: string;
  state: "verified" | "review" | "needs-update";
};

export type PrivacyAccountSnapshot = {
  heading: string;
  summary: string;
  consentHistory: ConsentHistoryItem[];
  profileReviewFields: ProfileReviewField[];
  accountRightsActions: AccountRightsAction[];
  notificationPreferences: NotificationPreference[];
  retentionNotes: string[];
};

export type DemoPersona = {
  href: string;
  title: string;
  text: string;
  seedState: string;
};

export type AuthHandoffStep = {
  title: string;
  detail: string;
};

export type DemoHandoffSnapshot = {
  heading: string;
  summary: string;
  personas: DemoPersona[];
  boundaryNotes: string[];
  handoffSteps: AuthHandoffStep[];
};
