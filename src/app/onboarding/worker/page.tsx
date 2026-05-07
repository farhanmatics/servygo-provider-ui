import { AuthShell } from "@/components/auth/auth-shell";
import { WorkerOnboardingWorkspace } from "@/components/auth/worker-onboarding-workspace";
import { getWorkerOnboardingSnapshot } from "@/lib/api/mock/auth-service";

export default async function WorkerOnboardingPage() {
  const snapshot = await getWorkerOnboardingSnapshot();

  return (
    <AuthShell
      eyebrow="Worker onboarding"
      title="Worker onboarding now has its own real workspace."
      summary="Phase 13 expands the worker path into a concrete mock onboarding flow covering invite context, readiness setup, provider association, and submit-for-review structure."
    >
      <WorkerOnboardingWorkspace snapshot={snapshot} />
    </AuthShell>
  );
}
