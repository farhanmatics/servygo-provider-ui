import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthShell } from "@/components/auth/auth-shell";
import { getVerificationSnapshot } from "@/lib/api/mock/auth-service";

export default async function VerifyPage() {
  const snapshot = await getVerificationSnapshot();

  return (
    <AuthShell
      eyebrow="Verification entry"
      title={snapshot.heading}
      summary={snapshot.summary}
    >
      <AuthFormCard
        eyebrow="Verification"
        title="Verify account"
        description="Verification now makes expiry and next-state routing visible, so future backend wiring does not have to redesign this route family."
        fields={snapshot.fields}
        primaryActionLabel={snapshot.primaryActionLabel}
        helperLinks={[
          { href: "/", label: "Back to sign in" },
          { href: "/auth/register", label: "Back to registration" },
        ]}
        notices={snapshot.states.map((state) => ({
          eyebrow: state.actionLabel,
          title: state.title,
          description: state.description,
          tone: state.tone,
        }))}
        footer={
          <p className="text-sm leading-7 text-[var(--stone)]">
            Verified users should later be routed by onboarding and approval
            state, not by a hardcoded success page.
          </p>
        }
      />
    </AuthShell>
  );
}
