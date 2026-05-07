import { AuthShell } from "@/components/auth/auth-shell";
import { ProviderOnboardingWorkspace } from "@/components/auth/provider-onboarding-workspace";
import { getProviderOnboardingSnapshot } from "@/lib/api/mock/auth-service";

export default async function ProviderIndividualOnboardingPage() {
  const snapshot = await getProviderOnboardingSnapshot("provider-individual");

  return (
    <AuthShell
      eyebrow="Provider individual onboarding"
      title="Individual onboarding now has its own distinct workspace."
      summary="Phase 12 gives solo providers a lighter, self-operated onboarding flow without the company-management overhead of the business path."
    >
      <ProviderOnboardingWorkspace snapshot={snapshot} />
    </AuthShell>
  );
}
