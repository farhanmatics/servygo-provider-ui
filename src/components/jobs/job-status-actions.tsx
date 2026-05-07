import type { JobExecutionAction } from "@/types/portal";

type JobStatusActionsProps = {
  actions: JobExecutionAction[];
};

const actionTone = {
  ready: "bg-[var(--mint)] text-[var(--forest)]",
  active: "bg-[var(--pale)] text-[var(--forest)]",
  blocked: "bg-[#fff1f4] text-[var(--ink)]",
  complete: "bg-[rgba(12,21,9,0.08)] text-[var(--forest)]",
};

export function JobStatusActions({ actions }: JobStatusActionsProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Execution actions
      </h3>
      <div className="mt-4 space-y-3">
        {actions.map((action) => (
          <div
            key={action.label}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">
                {action.label}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${actionTone[action.state]}`}
              >
                {action.state}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {action.note}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
