import type { TrackingConsent } from "@/types/portal";

type TrackingConsentCardProps = {
  consent: TrackingConsent;
};

const tone = {
  granted: "bg-[var(--mint)] text-[var(--forest)]",
  required: "bg-[var(--pale)] text-[var(--forest)]",
  paused: "bg-[rgba(12,21,9,0.08)] text-[var(--forest)]",
};

export function TrackingConsentCard({ consent }: TrackingConsentCardProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Tracking consent
      </h3>
      <div className="mt-4">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${tone[consent.state]}`}
        >
          {consent.state}
        </span>
      </div>
      <p className="mt-4 text-sm leading-7 text-[var(--stone)]">{consent.note}</p>
    </div>
  );
}
