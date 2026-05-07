import type {
  AccessProfile,
  AccessState,
  AuthRouteKey,
  OnboardingRouteKey,
} from "@/types/auth";
import type { PortalRole } from "@/types/portal";

export const authRoutes: Record<AuthRouteKey, string> = {
  authHome: "/",
  signIn: "/auth/sign-in",
  register: "/auth/register",
  forgotPassword: "/auth/forgot-password",
  verify: "/auth/verify",
  otp: "/auth/otp",
  mfa: "/auth/mfa",
  sessionRole: "/auth/session-role",
  demoHome: "/demo",
  onboardingStatus: "/onboarding/status",
};

export const onboardingRoutes: Record<OnboardingRouteKey, string> = {
  providerCompany: "/onboarding/provider-company",
  providerIndividual: "/onboarding/provider-individual",
  worker: "/onboarding/worker",
};

export const accessStates: AccessState[] = [
  "anonymous",
  "authenticated",
  "mfa-required",
  "otp-sent",
  "otp-verified",
  "email-unverified",
  "registration-in-progress",
  "pending-review",
  "approved",
  "rejected-needs-resubmission",
  "invited-pending-acceptance",
  "suspended",
  "auth-failed",
  "password-reset-pending",
];

const roleToOnboardingRoute: Record<PortalRole, string> = {
  "provider-company": onboardingRoutes.providerCompany,
  "provider-individual": onboardingRoutes.providerIndividual,
  worker: onboardingRoutes.worker,
};

const roleToOverviewRoute: Record<PortalRole, string> = {
  "provider-company": "/provider-company/overview",
  "provider-individual": "/provider-individual/overview",
  worker: "/worker/overview",
};

export const defaultMockRole: PortalRole = "provider-company";

export function getOnboardingStartRoute(role: PortalRole) {
  return roleToOnboardingRoute[role];
}

export function getApprovedDestination(role: PortalRole) {
  return roleToOverviewRoute[role];
}

export function getEntryRouteForAccessProfile(profile: AccessProfile) {
  switch (profile.accessState) {
    case "anonymous":
      return authRoutes.authHome;
    case "authenticated":
      return profile.role ? getOnboardingStartRoute(profile.role) : authRoutes.register;
    case "mfa-required":
    case "otp-sent":
      return authRoutes.otp;
    case "otp-verified":
      return profile.role
        ? getApprovedDestination(profile.role)
        : getApprovedDestination(defaultMockRole);
    case "email-unverified":
      return authRoutes.verify;
    case "auth-failed":
      return authRoutes.signIn;
    case "password-reset-pending":
      return authRoutes.forgotPassword;
    case "registration-in-progress":
      return profile.onboardingRoute
        ? profile.onboardingRoute
        : profile.role
          ? getOnboardingStartRoute(profile.role)
          : authRoutes.register;
    case "pending-review":
    case "rejected-needs-resubmission":
    case "invited-pending-acceptance":
    case "suspended":
      return authRoutes.onboardingStatus;
    case "approved":
      return profile.role ? getApprovedDestination(profile.role) : authRoutes.authHome;
    default:
      return authRoutes.authHome;
  }
}
