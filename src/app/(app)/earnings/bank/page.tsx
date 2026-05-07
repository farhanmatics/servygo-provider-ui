"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  getBankAccount,
  saveBankAccount,
  type BankAccountStub,
} from "@/lib/mock/earnings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";

export default function BankAccountPage() {
  const { persona } = useAuth();
  const [bank, setBank] = React.useState<BankAccountStub | null>(null);

  React.useEffect(() => {
    queueMicrotask(() => setBank(getBankAccount()));
  }, []);

  if (!persona) return null;

  if (!can(persona, "earnings.requestPayout")) {
    return (
      <Card className="max-w-lg p-6 text-sm text-stone">
        Bank account for payouts is managed by your company.
      </Card>
    );
  }

  if (!bank) return null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <BankForm
        initial={bank}
        onSave={(next) => {
          const saved = saveBankAccount(next);
          setBank(saved);
          toast({
            tone: "success",
            title: "Bank details updated (mock)",
            description: "Stripe Connect verification is stubbed in Phase D.",
          });
        }}
      />
      <Card className="h-fit p-5 text-sm text-stone">
        <p className="font-semibold text-forest">Verification (stub)</p>
        <p className="mt-2 leading-relaxed">
          In production, micro-deposits or instant bank auth confirm ownership.
          Here, toggling &quot;verified&quot; simulates a passed check (FR-8.7).
        </p>
      </Card>
    </div>
  );
}

function BankForm({
  initial,
  onSave,
}: {
  initial: BankAccountStub;
  onSave: (b: BankAccountStub) => void;
}) {
  const digits = initial.last4.replace(/\D/g, "").slice(-4);
  const [institution, setInstitution] = React.useState(initial.institution);
  const [last4, setLast4] = React.useState(digits);
  const [verified, setVerified] = React.useState(initial.verified);

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl text-forest">Payout account</h2>
        {verified ? (
          <Badge tone="success">Verified</Badge>
        ) : (
          <Badge tone="warning">Unverified</Badge>
        )}
      </div>
      <p className="mt-2 text-sm text-stone">
        Mock Stripe-style form — no real PCI data is collected.
      </p>

      <Field label="Institution" className="mt-5" htmlFor="inst">
        <Input
          id="inst"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
        />
      </Field>
      <Field label="Last 4 digits" className="mt-3" htmlFor="last4">
        <Input
          id="last4"
          value={last4}
          onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
          maxLength={4}
        />
      </Field>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={verified}
          onChange={(e) => setVerified(e.target.checked)}
        />
        Mark account as verified (demo)
      </label>

      <Button
        variant="primary"
        className="mt-6"
        onClick={() =>
          onSave({ institution, last4: `••${last4}`, verified })
        }
      >
        Save (mock)
      </Button>
    </Card>
  );
}
