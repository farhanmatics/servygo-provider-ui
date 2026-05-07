import type { DocumentReuploadGuide } from "@/types/portal";

type DocumentReuploadCardProps = {
  guide: DocumentReuploadGuide;
};

export function DocumentReuploadCard({ guide }: DocumentReuploadCardProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        {guide.title}
      </h3>
      <p className="mt-4 text-sm leading-7 text-[var(--stone)]">{guide.note}</p>
      <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
        {guide.requiredItems.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </div>
    </section>
  );
}
