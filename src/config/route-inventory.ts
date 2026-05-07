import { getCapabilitiesForRole } from "@/config/roles";
import type { PortalRole } from "@/types/portal";

export const publicAuthRoutes = [
  "/",
  "/auth",
  "/auth/sign-in",
  "/auth/otp",
  "/auth/mfa",
  "/auth/forgot-password",
  "/auth/register",
  "/auth/verify",
  "/auth/session-role",
  "/demo",
  "/onboarding/provider-company",
  "/onboarding/provider-individual",
  "/onboarding/worker",
  "/onboarding/status",
] as const;

export const baseRoleShellSections = [
  "overview",
  "jobs",
  "messages",
  "schedule",
  "notifications",
  "documents",
  "performance",
  "issues",
  "settings",
] as const;

export function getExpectedShellRoutes(role: PortalRole) {
  const baseHref = `/${role}`;
  const capabilities = getCapabilitiesForRole(role);
  const routes = baseRoleShellSections.map((section) => `${baseHref}/${section}`);

  if (capabilities.canManageWorkers) {
    routes.splice(5, 0, `${baseHref}/team`);
  }

  if (capabilities.canManagePayouts) {
    routes.splice(capabilities.canManageWorkers ? 6 : 5, 0, `${baseHref}/earnings`);
  }

  return routes;
}
