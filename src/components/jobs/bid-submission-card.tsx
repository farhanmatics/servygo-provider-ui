import type { BidActivity, PortalRole } from "@/types/portal";

type BidSubmissionCardProps = {
  role: PortalRole;
  bids: BidActivity[];
};

export function BidSubmissionCard({ role, bids }: BidSubmissionCardProps) {
  const showComposer = role !== "worker";

  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Bid submission
      </h3>
      <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
        The UI below is mock-driven now, but already separated so developers can replace it later with real bid create and update calls.
      </p>
      {showComposer ? (
        <div className="mt-4 rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 text-sm leading-7 text-[var(--stone)]">
          Draft bid fields would live here:
          price,
          estimated duration,
          and an explanatory note for the customer.
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {bids.map((bid) => (
          <span
            key={bid.id}
            className="rounded-full border border-[var(--linen)] bg-[var(--warm)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]"
          >
            {bid.status}: {bid.amountLabel}
          </span>
        ))}
      </div>
    </div>
  );
}
