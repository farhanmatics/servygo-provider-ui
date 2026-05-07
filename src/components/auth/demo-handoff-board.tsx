import type { DemoHandoffSnapshot } from "@/types/auth";

type DemoHandoffBoardProps = {
  snapshot: DemoHandoffSnapshot;
};

export function DemoHandoffBoard({ snapshot }: DemoHandoffBoardProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-[28px] border border-[var(--sand)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
          Phase 16
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
          {snapshot.heading}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
          {snapshot.summary}
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-[28px] border border-[var(--sand)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Demo boundary rules
          </h3>
          <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
            {snapshot.boundaryNotes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-[var(--sand)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Real-service handoff
          </h3>
          <div className="mt-4 space-y-3">
            {snapshot.handoffSteps.map((step) => (
              <div
                key={step.title}
                className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4"
              >
                <p className="text-sm font-semibold text-[var(--forest)]">
                  {step.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
