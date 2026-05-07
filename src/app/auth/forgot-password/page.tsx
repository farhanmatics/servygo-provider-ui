import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthShell } from "@/components/auth/auth-shell";
import { getPasswordRecoverySnapshot } from "@/lib/api/mock/auth-service";

export default async function ForgotPasswordPage() {
  const snapshot = await getPasswordRecoverySnapshot();

  return (
    <AuthShell
      eyebrow="Account recovery"
      title={snapshot.heading}
      summary={snapshot.summary}
    >
      <AuthFormCard
        eyebrow="Reset request"
        title="Forgot password"
        description="Recovery now aligns with the same auth model as sign-in and OTP, so reset handling stays inside the provider portal's real auth flow."
        fields={snapshot.fields}
        primaryActionLabel={snapshot.primaryActionLabel}
        helperLinks={[
          { href: "/", label: "Back to sign in" },
          { href: "/auth/register", label: "Create account" },
        ]}
        notices={snapshot.states.map((state) => ({
          eyebrow: state.actionLabel,
          title: state.title,
          description: state.description,
          tone: state.tone,
        }))}
        footer={
          <p className="text-sm leading-7 text-[var(--stone)]">
            Recovery events should later integrate with the real auth provider,
            audit logging, resend cooldown rules, and notification delivery
            seams.
          </p>
        }
      />
    </AuthShell>
  );
}
