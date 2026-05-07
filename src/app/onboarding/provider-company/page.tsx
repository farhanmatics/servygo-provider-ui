import { AuthShell } from "@/components/auth/auth-shell";
import { ProviderOnboardingWorkspace } from "@/components/auth/provider-onboarding-workspace";
import { getProviderOnboardingSnapshot } from "@/lib/api/mock/auth-service";

export default async function ProviderCompanyOnboardingPage() {
  const snapshot = await getProviderOnboardingSnapshot("provider-company");

  return (
    <AuthShell
      eyebrow="Provider company onboarding"
      title="Company onboarding is now a real mock workspace."
      summary="Phase 11 expands the company branch beyond a start page into business identity, service footprint, staffing readiness, and submit-for-review structure."
    >
      <ProviderOnboardingWorkspace snapshot={snapshot} />
    </AuthShell>
  );
}
