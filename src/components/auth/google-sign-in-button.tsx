import type { LoginMethodCard } from "@/types/auth";

type GoogleSignInButtonProps = {
  method: LoginMethodCard;
};

export function GoogleSignInButton({ method }: GoogleSignInButtonProps) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-center gap-3 rounded-[22px] border border-[rgba(12,21,9,0.12)] bg-white px-4 py-4 text-left shadow-[0_10px_28px_rgba(12,21,9,0.04)] transition hover:border-[var(--leaf)] hover:bg-[var(--warm)]"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--linen)] bg-[var(--warm)] text-lg font-semibold text-[var(--forest)]">
        G
      </span>
      <span className="text-sm font-semibold text-[var(--forest)]">{method.title}</span>
    </button>
  );
}
