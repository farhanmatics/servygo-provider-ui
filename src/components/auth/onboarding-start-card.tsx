import Link from "next/link";

import { authRoutes } from "@/config/auth-foundation";
import type { RoleOnboardingStartSnapshot } from "@/types/auth";

type OnboardingStartCardProps = {
  snapshot: RoleOnboardingStartSnapshot;
};

export function OnboardingStartCard({ snapshot }: OnboardingStartCardProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="rounded-[32px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Role onboarding start
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none text-[var(--forest)]">
          {snapshot.heading}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
          {snapshot.summary}
        </p>

        <div className="mt-8 space-y-4">
          {snapshot.steps.map((step) => (
            <article
              key={step.title}
              className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5"
            >
              <h3 className="text-xl font-semibold text-[var(--forest)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                {step.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[32px] border border-[var(--linen)] bg-[var(--warm)] px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Next checkpoints
        </p>
        <div className="mt-5 space-y-3">
          {snapshot.checklist.map((item) => (
            <article
              key={item}
              className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4 text-sm leading-6 text-[var(--stone)]"
            >
              {item}
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 text-sm text-[var(--mid)]">
          <Link href={authRoutes.register} className="font-semibold">
            Back to registration entry
          </Link>
          <Link href={authRoutes.signIn} className="font-semibold">
            Return to sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
