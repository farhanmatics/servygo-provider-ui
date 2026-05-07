type AuthMethodDividerProps = {
  label?: string;
};

export function AuthMethodDivider({
  label = "Or continue with",
}: AuthMethodDividerProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-[rgba(12,21,9,0.1)]" />
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        {label}
      </span>
      <div className="h-px flex-1 bg-[rgba(12,21,9,0.1)]" />
    </div>
  );
}
