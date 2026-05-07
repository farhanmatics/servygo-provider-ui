import type { SafetyAction } from "@/types/portal";

type JobSafetyPanelProps = {
  actions: SafetyAction[];
};

const tone = {
  ready: "bg-[var(--mint)] text-[var(--forest)]",
  escalated: "bg-[#fff1f4] text-[var(--ink)]",
  monitoring: "bg-[var(--pale)] text-[var(--forest)]",
};

export function JobSafetyPanel({ actions }: JobSafetyPanelProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Safety and escalation
      </h3>
      <div className="mt-4 space-y-3">
        {actions.map((action) => (
          <div
            key={action.label}
            className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">
                {action.label}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${tone[action.status]}`}
              >
                {action.status}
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
