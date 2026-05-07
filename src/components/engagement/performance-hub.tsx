import type { PerformanceSnapshot } from "@/types/portal";
import { TrustSignalsPanel } from "@/components/engagement/trust-signals-panel";

type PerformanceHubProps = {
  snapshot: PerformanceSnapshot;
};

export function PerformanceHub({ snapshot }: PerformanceHubProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Performance
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none sm:text-5xl">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {snapshot.metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
              {metric.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--forest)]">
              {metric.value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Current tier
            </h3>
            <p className="mt-4 text-xl font-semibold text-[var(--forest)]">
              {snapshot.tierLabel}
            </p>
          </div>

          <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Coaching focus
            </h3>
            <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
              {snapshot.coachingNotes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          </div>

          <TrustSignalsPanel items={snapshot.trustSignals} />
        </div>

        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Recent customer feedback
          </h3>
          <div className="mt-4 space-y-3">
            {snapshot.customerQuotes.map((quote) => (
              <div
                key={quote.id}
                className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
              >
                <p className="text-sm font-semibold text-[var(--forest)]">
                  {quote.customer}
                </p>
                <p className="mt-2 text-sm leading-7 text-[var(--stone)]">
                  {quote.quote}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                  {quote.receivedAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
