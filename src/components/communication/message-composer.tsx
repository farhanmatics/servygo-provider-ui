type MessageComposerProps = {
  hint: string;
};

export function MessageComposer({ hint }: MessageComposerProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Compose reply
      </h3>
      <p className="mt-3 text-sm leading-7 text-[var(--stone)]">{hint}</p>
      <div className="mt-4 rounded-[22px] border border-[var(--linen)] bg-white px-4 py-4 text-sm leading-7 text-[var(--stone)]">
        Mock composer surface for text replies, arrival updates, and photo-sharing attachments.
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <span className="rounded-full border border-[var(--linen)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]">
          Attach photo
        </span>
        <span className="rounded-full bg-[var(--gold)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
          Send message
        </span>
      </div>
    </div>
  );
}
