import type { PerformanceSnapshot } from "@/types/portal";

type TrustSignalsPanelProps = {
  items: PerformanceSnapshot["trustSignals"];
};

const tone = {
  healthy: "bg-[var(--mint)] text-[var(--forest)]",
  watch: "bg-[var(--pale)] text-[var(--forest)]",
  critical: "bg-[#fff1f4] text-[var(--ink)]",
};

export function TrustSignalsPanel({ items }: TrustSignalsPanelProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Trust signals
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">{item.title}</p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${tone[item.severity]}`}
              >
                {item.severity}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">{item.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
