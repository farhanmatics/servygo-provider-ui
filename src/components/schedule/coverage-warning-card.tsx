type CoverageWarningCardProps = {
  notes: string[];
};

export function CoverageWarningCard({ notes }: CoverageWarningCardProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Scheduling policy
      </h3>
      <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </section>
  );
}
