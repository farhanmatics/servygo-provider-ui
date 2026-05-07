import type { PayoutRequestState } from "@/types/portal";

type PayoutRequestCardProps = {
  request: PayoutRequestState;
};

export function PayoutRequestCard({ request }: PayoutRequestCardProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Payout request
      </h3>
      <p className="mt-4 text-sm font-semibold text-[var(--forest)]">{request.label}</p>
      <p className="mt-3 text-sm leading-7 text-[var(--stone)]">{request.note}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-[var(--linen)] bg-[var(--warm)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]">
          {request.minimumAmount}
        </span>
        <span className="rounded-full border border-[var(--linen)] bg-[var(--warm)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]">
          {request.feeNote}
        </span>
      </div>
    </div>
  );
}
