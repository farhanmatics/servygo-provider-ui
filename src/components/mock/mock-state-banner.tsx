import {
  hasActiveMockControls,
  type MockControls,
} from "@/lib/mock-controls";

type MockStateBannerProps = {
  controls: MockControls;
};

export function MockStateBanner({ controls }: MockStateBannerProps) {
  if (!hasActiveMockControls(controls)) {
    return null;
  }

  return (
    <section className="rounded-[24px] border border-[var(--sand)] bg-[var(--warm)] px-5 py-4 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        Mock controls active
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]">
        <span className="rounded-full bg-white px-3 py-1">
          scenario: {controls.scenario}
        </span>
        <span className="rounded-full bg-white px-3 py-1">
          latency: {controls.latencyMs}ms
        </span>
        {controls.errorTarget ? (
          <span className="rounded-full bg-[#fff1f4] px-3 py-1 text-[var(--ink)]">
            forced error: {controls.errorTarget}
          </span>
        ) : null}
      </div>
    </section>
  );
}
