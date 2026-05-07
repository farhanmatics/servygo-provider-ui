type OnboardingProgressProps = {
  currentStep: number;
  totalSteps: number;
  label: string;
};

export function OnboardingProgress({
  currentStep,
  totalSteps,
  label,
}: OnboardingProgressProps) {
  const progress = Math.max(0, Math.min(100, (currentStep / totalSteps) * 100));
  const steps = Array.from({ length: totalSteps }, (_, index) => index + 1);

  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
            Onboarding progress
          </p>
          <p className="mt-2 text-sm font-semibold text-[var(--forest)]">
            {label}
          </p>
        </div>
        <p className="text-sm font-semibold text-[var(--stone)]">
          Step {currentStep} of {totalSteps}
        </p>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,var(--gold),var(--leaf))]"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {steps.map((step) => {
          const isCurrent = step === currentStep;
          const isComplete = step < currentStep;

          return (
            <div
              key={step}
              className={`rounded-[18px] border px-3 py-3 text-center text-xs font-semibold uppercase tracking-[0.14em] ${
                isCurrent
                  ? "border-[var(--leaf)] bg-white text-[var(--forest)]"
                  : isComplete
                    ? "border-transparent bg-[rgba(96,138,61,0.12)] text-[var(--forest)]"
                    : "border-[var(--linen)] bg-white/70 text-[var(--mid)]"
              }`}
            >
              Step {step}
            </div>
          );
        })}
      </div>
    </section>
  );
}
