import { AccessStatusBoard } from "@/components/auth/access-status-board";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAccessStatusSnapshot } from "@/lib/api/mock/auth-service";

export default async function OnboardingStatusPage() {
  const snapshot = await getAccessStatusSnapshot();

  return (
    <AuthShell
      eyebrow="Account status and routing"
      title="Auth state now has a real destination."
      summary="Phase 14 turns the abstract access states from the auth foundation into a concrete status experience for pending, invited, approved, rejected, and suspended users."
    >
      <AccessStatusBoard snapshot={snapshot} />
    </AuthShell>
  );
}
