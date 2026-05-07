import type { EarningsBreakdownItem } from "@/types/portal";

type EarningsBreakdownListProps = {
  items: EarningsBreakdownItem[];
};

export function EarningsBreakdownList({ items }: EarningsBreakdownListProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Earnings breakdown
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">{item.label}</p>
              <span className="text-sm font-semibold text-[var(--forest)]">
                {item.amountLabel}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">{item.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
