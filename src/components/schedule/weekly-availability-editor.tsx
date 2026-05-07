import type { AvailabilityDraft } from "@/types/portal";

type WeeklyAvailabilityEditorProps = {
  items: AvailabilityDraft[];
  overrideNote?: string;
};

const stateTone = {
  editable: "bg-[var(--mint)] text-[var(--forest)]",
  locked: "bg-[#fff1f4] text-[var(--ink)]",
  "provider-assigned": "bg-[var(--pale)] text-[var(--forest)]",
};

export function WeeklyAvailabilityEditor({
  items,
  overrideNote,
}: WeeklyAvailabilityEditorProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Availability editor
      </h3>
      {overrideNote ? (
        <p className="mt-3 text-sm leading-7 text-[var(--stone)]">{overrideNote}</p>
      ) : null}
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.day}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--forest)]">{item.day}</p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${stateTone[item.state]}`}
              >
                {item.state.replace("-", " ")}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {item.start} - {item.end}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
