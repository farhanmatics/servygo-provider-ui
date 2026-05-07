import type { IssuesSnapshot } from "@/types/portal";
import { RiskFlagsList } from "@/components/compliance/risk-flags-list";

type IssuesCenterProps = {
  snapshot: IssuesSnapshot;
};

const disputeTone = {
  "awaiting-response": "bg-[#fff1f4] text-[var(--ink)]",
  "under-review": "bg-[var(--pale)] text-[var(--forest)]",
  resolved: "bg-[var(--mint)] text-[var(--forest)]",
};

export function IssuesCenter({ snapshot }: IssuesCenterProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Reviews and issues
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Review summary
          </h3>
          <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
            <p>Average rating: {snapshot.reviewSummary.averageRating}</p>
            <p>Total reviews: {snapshot.reviewSummary.totalReviews}</p>
            <p>{snapshot.reviewSummary.highlight}</p>
          </div>
          </div>

          <RiskFlagsList items={snapshot.riskFlags} />
        </div>

        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Active disputes and risk follow-up
          </h3>
          <div className="mt-4 space-y-3">
            {snapshot.disputes.map((issue) => (
              <div
                key={issue.id}
                className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--forest)]">{issue.title}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${disputeTone[issue.status]}`}
                  >
                    {issue.status}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--stone)]">{issue.note}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                  {issue.updatedAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
