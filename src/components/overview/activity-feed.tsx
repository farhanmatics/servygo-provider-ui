import type { ActivityItem } from "@/types/portal";

type ActivityFeedProps = {
  items: ActivityItem[];
};

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
        Recent activity
      </p>
      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <article
            key={`${item.title}-${item.timestamp}`}
            className="border-l-2 border-[var(--spring)] pl-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-[var(--forest)]">
                {item.title}
              </h3>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--stone)]">
                {item.timestamp}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
