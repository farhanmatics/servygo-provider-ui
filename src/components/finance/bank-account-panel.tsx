import type { BankAccountSummary } from "@/types/portal";

type BankAccountPanelProps = {
  bankAccount: BankAccountSummary;
};

const statusTone = {
  connected: "bg-[var(--mint)] text-[var(--forest)]",
  "needs-update": "bg-[#fff1f4] text-[var(--ink)]",
  "pending-review": "bg-[var(--pale)] text-[var(--forest)]",
};

export function BankAccountPanel({ bankAccount }: BankAccountPanelProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Bank account
      </h3>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--forest)]">
          {bankAccount.institutionLabel}
        </p>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${statusTone[bankAccount.status]}`}
        >
          {bankAccount.status.replace("-", " ")}
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
        {bankAccount.ownerLabel} · {bankAccount.accountMask}
      </p>
    </div>
  );
}
