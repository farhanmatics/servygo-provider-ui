import type { PendingAction } from "@/types/portal";

type ActionListProps = {
  actions: PendingAction[];
};

const toneBadge = {
  warning: "bg-[var(--pale)] text-[var(--forest)]",
  blocked: "bg-[#fff1f4] text-[var(--ink)]",
  success: "bg-[var(--mint)] text-[var(--forest)]",
};

export function ActionList({ actions }: ActionListProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
        Pending actions
      </p>
      <div className="mt-5 space-y-3">
        {actions.map((action) => (
          <article
            key={action.title}
            className="rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-[var(--forest)]">
                {action.title}
              </h3>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${toneBadge[action.tone]}`}
              >
                {action.dueLabel}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              Owner: {action.owner}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
