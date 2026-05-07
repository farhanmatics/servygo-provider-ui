import type { NotificationsSnapshot } from "@/types/portal";

type EscalationHistoryProps = {
  items: NotificationsSnapshot["safetyHistory"];
};

const tone = {
  sent: "bg-[var(--pale)] text-[var(--forest)]",
  monitoring: "bg-[#fff1f4] text-[var(--ink)]",
  resolved: "bg-[var(--mint)] text-[var(--forest)]",
};

export function EscalationHistory({ items }: EscalationHistoryProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Safety history
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">{item.title}</p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${tone[item.status]}`}
              >
                {item.status}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
              {item.updatedAt}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
