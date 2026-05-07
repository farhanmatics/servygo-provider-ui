type AsyncSectionStateProps = {
  title: string;
  description: string;
  tone?: "warning" | "blocked" | "success";
};

const toneStyles = {
  warning: "border-[var(--gold)] bg-[var(--pale)] text-[var(--forest)]",
  blocked: "border-[var(--error)] bg-[#fff1f4] text-[var(--ink)]",
  success: "border-[var(--leaf)] bg-[var(--mint)] text-[var(--forest)]",
};

export function AsyncSectionState({
  title,
  description,
  tone = "warning",
}: AsyncSectionStateProps) {
  return (
    <section
      className={`rounded-[24px] border px-5 py-4 shadow-[0_18px_44px_rgba(12,21,9,0.08)] ${toneStyles[tone]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em]">
        Attention needed
      </p>
      <h3 className="mt-2 text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 opacity-80">{description}</p>
    </section>
  );
}
