import { AsyncSectionState } from "@/components/states/async-section-state";
import type { WorkerOnboardingSnapshot } from "@/types/auth";
import { OnboardingProgress } from "@/components/auth/onboarding-progress";
import { OnboardingRoleSelector } from "@/components/auth/onboarding-role-selector";

type WorkerOnboardingWorkspaceProps = {
  snapshot: WorkerOnboardingSnapshot;
};

export function WorkerOnboardingWorkspace({
  snapshot,
}: WorkerOnboardingWorkspaceProps) {
  return (
    <div className="space-y-6">
      <OnboardingRoleSelector activeRole="worker" />
      <OnboardingProgress
        currentStep={2}
        totalSteps={4}
        label="Shared account setup is complete. Worker-specific readiness setup is in progress."
      />

      <section className="rounded-[32px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Worker onboarding
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)] sm:text-4xl lg:text-5xl">
          {snapshot.heading}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          {snapshot.sections.map((section) => (
            <article
              key={section.title}
              className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]"
            >
              <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
                {section.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
                {section.description}
              </p>

              <div className="mt-5 space-y-4">
                {section.fields.map((field) => (
                  <div key={field.label} className="rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
                      {field.label}
                    </p>
                    <div className="mt-2 rounded-[18px] border border-[var(--linen)] bg-white px-4 py-4 text-sm text-[var(--stone)]">
                      {field.placeholder}
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[var(--stone)]">
                      {field.helper}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="space-y-4">
          <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
              Current stage
            </p>
            <h3 className="mt-3 font-[family-name:var(--font-heading)] text-2xl leading-none text-[var(--forest)]">
              Worker readiness in progress
            </h3>
            <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
              The account foundation is already in place. This step collects the
              operational readiness details used for invite acceptance, provider
              association, and later approval routing.
            </p>
          </section>

          <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
              Worker readiness checklist
            </p>
            <div className="mt-4 space-y-3">
              {snapshot.readinessChecklist.map((item) => (
                <article
                  key={item}
                  className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4 text-sm leading-6 text-[var(--stone)]"
                >
                  {item}
                </article>
              ))}
            </div>
          </section>

          <AsyncSectionState
            title={snapshot.submitState.label}
            description={snapshot.submitState.note}
            tone={snapshot.submitState.tone}
          />
        </div>
      </section>
    </div>
  );
}
