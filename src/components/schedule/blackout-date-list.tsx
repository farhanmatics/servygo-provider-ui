import type { BlackoutDate } from "@/types/portal";

type BlackoutDateListProps = {
  items: BlackoutDate[];
};

export function BlackoutDateList({ items }: BlackoutDateListProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Blackout dates
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={`${item.date}-${item.reason}`}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <p className="text-sm font-semibold text-[var(--forest)]">{item.date}</p>
            <p className="mt-1 text-sm leading-6 text-[var(--stone)]">{item.reason}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
