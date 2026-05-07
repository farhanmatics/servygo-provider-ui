import { BankAccountPanel } from "@/components/finance/bank-account-panel";
import { EarningsBreakdownList } from "@/components/finance/earnings-breakdown-list";
import { PayoutRequestCard } from "@/components/finance/payout-request-card";
import type { EarningsSnapshot } from "@/types/portal";

type EarningsDashboardProps = {
  snapshot: EarningsSnapshot;
};

const payoutTone = {
  ready: "bg-[var(--mint)] text-[var(--forest)]",
  processing: "bg-[var(--pale)] text-[var(--forest)]",
  "on-hold": "bg-[#fff1f4] text-[var(--ink)]",
};

const transactionTone = {
  paid: "bg-[var(--mint)] text-[var(--forest)]",
  processing: "bg-[var(--pale)] text-[var(--forest)]",
  held: "bg-[#fff1f4] text-[var(--ink)]",
};

export function EarningsDashboard({ snapshot }: EarningsDashboardProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Earnings workspace
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {snapshot.summaryCards.map((card) => (
          <article
            key={card.label}
            className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
              {card.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--forest)]">
              {card.value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <PayoutRequestCard request={snapshot.payoutRequest} />
          <BankAccountPanel bankAccount={snapshot.bankAccount} />
        </div>

        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Payout state
          </h3>
          <div className="mt-4 rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${payoutTone[snapshot.payoutStatus.state]}`}
            >
              {snapshot.payoutStatus.label}
            </span>
            <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
              {snapshot.payoutStatus.note}
            </p>
          </div>
        </div>
      </section>

      <EarningsBreakdownList items={snapshot.earningsBreakdown} />

      <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
          Recent transactions
        </h3>
        <div className="mt-4 space-y-3">
          {snapshot.transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[var(--forest)]">
                  {transaction.title}
                </p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${transactionTone[transaction.status]}`}
                >
                  {transaction.status}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                {transaction.date} | {transaction.amountLabel}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
