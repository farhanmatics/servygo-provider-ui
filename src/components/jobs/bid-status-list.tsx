import type { BidActivity } from "@/types/portal";

type BidStatusListProps = {
  bids: BidActivity[];
};

const bidTone = {
  draft: "bg-[rgba(12,21,9,0.08)] text-[var(--forest)]",
  pending: "bg-[var(--pale)] text-[var(--forest)]",
  accepted: "bg-[var(--mint)] text-[var(--forest)]",
  rejected: "bg-[#fff1f4] text-[var(--ink)]",
};

export function BidStatusList({ bids }: BidStatusListProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Bid history
      </h3>
      <div className="mt-4 space-y-3">
        {bids.map((bid) => (
          <div
            key={bid.id}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">
                {bid.amountLabel} · {bid.durationLabel}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${bidTone[bid.status]}`}
              >
                {bid.status}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {bid.note}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
              {bid.updatedAt}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
