import type { JobEvidenceItem } from "@/types/portal";

type JobEvidencePanelProps = {
  items: JobEvidenceItem[];
  settlementNote?: string;
};

const evidenceTone = {
  uploaded: "bg-[var(--mint)] text-[var(--forest)]",
  required: "bg-[var(--pale)] text-[var(--forest)]",
  "pending-review": "bg-[#fff1f4] text-[var(--ink)]",
};

export function JobEvidencePanel({
  items,
  settlementNote,
}: JobEvidencePanelProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Evidence and settlement
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-[var(--forest)]">
                {item.label}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${evidenceTone[item.state]}`}
              >
                {item.state}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {item.note}
            </p>
          </div>
        ))}
      </div>
      {settlementNote ? (
        <div className="mt-4 rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 text-sm leading-7 text-[var(--stone)]">
          {settlementNote}
        </div>
      ) : null}
    </div>
  );
}
