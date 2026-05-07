import type { SuspensionImpact } from "@/types/portal";

type SuspensionImpactBannerProps = {
  impact: SuspensionImpact;
};

export function SuspensionImpactBanner({ impact }: SuspensionImpactBannerProps) {
  return (
    <section className="rounded-[28px] border border-[rgba(184,98,58,0.28)] bg-[rgba(184,98,58,0.1)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        Suspension impact
      </p>
      <h3 className="mt-3 font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        {impact.title}
      </h3>
      <p className="mt-4 text-sm leading-7 text-[var(--stone)]">{impact.note}</p>
    </section>
  );
}
