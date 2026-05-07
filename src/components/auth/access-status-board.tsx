import { AsyncSectionState } from "@/components/states/async-section-state";
import type { AccessStatusSnapshot } from "@/types/auth";

type AccessStatusBoardProps = {
  snapshot: AccessStatusSnapshot;
};

export function AccessStatusBoard({ snapshot }: AccessStatusBoardProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-[32px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Access status routing
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none text-[var(--forest)]">
          {snapshot.heading}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {snapshot.cards.map((card) => (
          <AsyncSectionState
            key={card.state}
            title={card.title}
            description={`${card.description} ${card.nextStep}`}
            tone={card.tone}
          />
        ))}
      </section>
    </div>
  );
}
