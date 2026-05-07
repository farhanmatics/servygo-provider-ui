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

export type AuthFoundationService = {
  getFoundationSnapshot(): Promise<AuthFoundationSnapshot>;
  getLoginSnapshot(): Promise<LoginSnapshot>;
  signInWithPassword(input: {
    email: string;
    password: string;
  }): Promise<AuthAttemptResult>;
  signInWithGoogle(input?: { emailHint?: string }): Promise<AuthAttemptResult>;
  getMfaChallengeSnapshot(): Promise<MfaChallengeSnapshot>;
  startMfaChallenge(input?: {
    channel?: "email-otp";
  }): Promise<MfaChallengeSnapshot>;
  verifyOtp(input: {
    challengeId: string;
    code: string;
  }): Promise<OtpVerificationResult>;
  resendOtp(input: { challengeId: string }): Promise<MfaChallengeSnapshot>;
  getSessionRoleSnapshot(): Promise<SessionRoleSnapshot>;
  getPasswordRecoverySnapshot(): Promise<PasswordRecoverySnapshot>;
  getVerificationSnapshot(): Promise<VerificationSnapshot>;
  getAccountSetupSnapshot(): Promise<AccountSetupSnapshot>;
  getRoleOnboardingStartSnapshot(
    role: PortalRole,
  ): Promise<RoleOnboardingStartSnapshot>;
  getProviderOnboardingSnapshot(
    role: Extract<PortalRole, "provider-company" | "provider-individual">,
  ): Promise<ProviderOnboardingSnapshot>;
  getWorkerOnboardingSnapshot(): Promise<WorkerOnboardingSnapshot>;
  getAccessStatusSnapshot(): Promise<AccessStatusSnapshot>;
  getPrivacyAccountSnapshot(role: PortalRole): Promise<PrivacyAccountSnapshot>;
  getDemoHandoffSnapshot(): Promise<DemoHandoffSnapshot>;
};
