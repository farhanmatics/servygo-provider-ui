type SafetyAlertCardProps = {
  note: string;
};

export function SafetyAlertCard({ note }: SafetyAlertCardProps) {
  return (
    <div className="rounded-[28px] border border-[rgba(184,98,58,0.28)] bg-[rgba(184,98,58,0.1)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        Emergency path
      </p>
      <h3 className="mt-3 font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Safety alert surface
      </h3>
      <p className="mt-4 text-sm leading-7 text-[var(--stone)]">{note}</p>
    </div>
  );
}
