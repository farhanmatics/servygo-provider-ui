export function FraudMonitoringNote() {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Fraud and trust note
      </h3>
      <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
        This mock app now exposes visible trust and anomaly states, but the real fraud engine should remain rule-driven in backend services. The web role here is visibility, triage, and operational context rather than autonomous enforcement.
      </p>
    </div>
  );
}
