import Link from "next/link";

import type {
  MfaChallengeSnapshot,
  OtpVerificationResult,
} from "@/types/auth";

import { AuthStatusNotice } from "@/components/auth/auth-status-notice";
import { OtpCodeInput } from "@/components/auth/otp-code-input";

type MfaChallengePanelProps = {
  snapshot: MfaChallengeSnapshot;
  examples: OtpVerificationResult[];
  successRoute: string;
};

export function MfaChallengePanel({
  snapshot,
  examples,
  successRoute,
}: MfaChallengePanelProps) {
  return (
    <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded-[32px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          OTP verification
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none text-[var(--forest)]">
          {snapshot.heading}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--stone)]">
          {snapshot.summary}
        </p>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
              Delivery
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--forest)]">
              {snapshot.deliveryMethod}
            </p>
            <p className="mt-1 text-sm text-[var(--stone)]">
              {snapshot.maskedDestination}
            </p>
          </div>
          <div className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
              Expires in
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--forest)]">
              {Math.floor(snapshot.expirySeconds / 60)} minutes
            </p>
            <p className="mt-1 text-sm text-[var(--stone)]">
              Challenge ID: {snapshot.challengeId}
            </p>
          </div>
          <div className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
              Resend cooldown
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--forest)]">
              {snapshot.resendCooldownSeconds} seconds
            </p>
            <p className="mt-1 text-sm text-[var(--stone)]">
              {snapshot.codeLength}-digit code
            </p>
          </div>
        </div>

        <div className="mt-6">
          <OtpCodeInput codeLength={snapshot.codeLength} />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={successRoute}
            className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
          >
            Verify code
          </Link>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-[var(--linen)] bg-white px-5 py-3 text-sm font-semibold text-[var(--forest)] transition hover:border-[var(--leaf)]"
          >
            Resend code
          </button>
          <Link href="/" className="inline-flex items-center px-1 text-sm font-semibold text-[var(--mid)]">
            Return to sign in
          </Link>
        </div>

        <p className="mt-6 text-sm leading-7 text-[var(--stone)]">
          {snapshot.fallbackGuidance}
        </p>
      </div>

      <div className="space-y-4">
        <AuthStatusNotice
          eyebrow="Mock guidance"
          title="Any input continues in the happy-path demo flow"
          description="The demo app still exposes explicit OTP states for later service replacement, but the main mock path should feel frictionless for review and QA."
          tone="warning"
        />
        {examples.map((result) => (
          <AuthStatusNotice
            key={result.status}
            eyebrow={result.status}
            title={result.title}
            description={result.description}
            tone={
              result.status === "verified"
                ? "success"
                : result.status === "invalid-code"
                  ? "default"
                  : "blocked"
            }
          />
        ))}
      </div>
    </section>
  );
}
