"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { BankDraft } from "@/lib/onboarding/types";

/**
 * Canadian-format payout form: institution + transit + last-4.
 * We never ask for the full account number in the demo — matches the
 * Stripe Connect onboarding experience in production.
 */

export function BankForm({
  value,
  onChange,
}: {
  value: BankDraft;
  onChange: (next: BankDraft) => void;
}) {
  const patch = (p: Partial<BankDraft>) => onChange({ ...value, ...p });

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Account holder" required className="sm:col-span-2">
        <Input
          value={value.accountHolderName ?? ""}
          onChange={(e) => patch({ accountHolderName: e.target.value })}
          placeholder="Full legal name on the account"
        />
      </Field>
      <Field label="Institution #" required hint="3 digits">
        <Input
          value={value.institutionNumber ?? ""}
          onChange={(e) =>
            patch({
              institutionNumber: e.target.value.replace(/\D/g, "").slice(0, 3),
            })
          }
          inputMode="numeric"
          placeholder="001"
        />
      </Field>
      <Field label="Transit #" required hint="5 digits">
        <Input
          value={value.transitNumber ?? ""}
          onChange={(e) =>
            patch({
              transitNumber: e.target.value.replace(/\D/g, "").slice(0, 5),
            })
          }
          inputMode="numeric"
          placeholder="12345"
        />
      </Field>
      <Field
        label="Account (last 4)"
        required
        hint="We verify with a $0.01 deposit — never stored in full."
        className="sm:col-span-2"
      >
        <Input
          value={value.accountLast4 ?? ""}
          onChange={(e) =>
            patch({
              accountLast4: e.target.value.replace(/\D/g, "").slice(0, 4),
            })
          }
          inputMode="numeric"
          placeholder="0000"
        />
      </Field>
    </div>
  );
}
