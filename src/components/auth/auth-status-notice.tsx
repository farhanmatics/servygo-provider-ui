type AuthStatusNoticeProps = {
  eyebrow: string;
  title: string;
  description: string;
  tone?: "default" | "warning" | "blocked" | "success";
};

const toneStyles = {
  default: "border-[var(--linen)] bg-[var(--warm)]",
  warning: "border-[rgba(201,164,84,0.28)] bg-[rgba(201,164,84,0.12)]",
  blocked: "border-[rgba(184,98,58,0.28)] bg-[rgba(184,98,58,0.08)]",
  success: "border-[rgba(112,138,61,0.28)] bg-[rgba(235,245,212,0.55)]",
};

export function AuthStatusNotice({
  eyebrow,
  title,
  description,
  tone = "default",
}: AuthStatusNoticeProps) {
  return (
    <div className={`rounded-[24px] border px-4 py-4 ${toneStyles[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        {eyebrow}
      </p>
      <p className="mt-3 text-base font-semibold text-[var(--forest)]">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[var(--stone)]">{description}</p>
    </div>
  );
}
