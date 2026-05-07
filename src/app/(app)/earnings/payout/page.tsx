"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  getBankAccount,
  MIN_PAYOUT_CAD,
  PAYOUT_FEE_FIXED_CAD,
  PAYOUT_FEE_RATE,
  payoutFeePreview,
  requestPayout,
  walletSnapshot,
  formatMoney,
} from "@/lib/mock/earnings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";

export default function RequestPayoutPage() {
  const router = useRouter();
  const { persona, user } = useAuth();
  const [amount, setAmount] = React.useState("");
  const [confirm, setConfirm] = React.useState(false);

  if (!persona || !user) return null;

  if (!can(persona, "earnings.requestPayout")) {
    return (
      <Card className="max-w-lg p-6">
        <p className="font-semibold text-forest">Payouts not available</p>
        <p className="mt-2 text-sm text-stone">
          Your account type doesn&apos;t use Servygo instant payouts — earnings
          are handled by your organization.
        </p>
        <Button asChild variant="primary" className="mt-4">
          <Link href="/earnings">Back to overview</Link>
        </Button>
      </Card>
    );
  }

  const userId = user.id;
  const snap = walletSnapshot(persona, userId);
  const bank = getBankAccount();
  const n = parseFloat(amount.replace(/,/g, "")) || 0;
  const fee = n > 0 ? payoutFeePreview(n) : { fee: 0, youReceive: 0 };
  const canSubmit =
    n >= MIN_PAYOUT_CAD &&
    n <= snap.impliedBalance + 0.01 &&
    confirm &&
    bank.verified;

  function submit() {
    const dest =
      bank.last4.replace(/\D/g, "").slice(-4) || bank.last4;
    requestPayout({
      requesterId: userId,
      amount: n,
      destination: bank.last4,
    });
    toast({
      tone: "success",
      title: "Payout queued",
      description: `${formatMoney(n, snap.currency)} will move to account ending ${dest} after mock processing.`,
    });
    router.push("/earnings/payouts");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <Card className="p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
          Request payout (FR-8.8)
        </p>
        <h2 className="mt-1 font-serif text-2xl text-forest">
          Move money to your bank
        </h2>
        <p className="mt-2 text-sm text-stone">
          Minimum {formatMoney(MIN_PAYOUT_CAD, snap.currency)}. Mock fee:{" "}
          {(PAYOUT_FEE_RATE * 100).toFixed(2)}% +{" "}
          {formatMoney(PAYOUT_FEE_FIXED_CAD, "CAD")}{" "}
          per transfer.
        </p>

        <Field label="Amount (CAD)" className="mt-5" htmlFor="amt">
          <Input
            id="amt"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </Field>

        {n > 0 ? (
          <ul className="mt-4 space-y-1 rounded-xl border border-sand bg-warm/40 p-4 text-sm">
            <li className="flex justify-between">
              <span className="text-stone">Estimated fee</span>
              <span className="font-medium text-forest">
                {formatMoney(fee.fee, snap.currency)}
              </span>
            </li>
            <li className="flex justify-between font-semibold text-forest">
              <span>You receive</span>
              <span>{formatMoney(fee.youReceive, snap.currency)}</span>
            </li>
          </ul>
        ) : null}

        {n > 0 && n < MIN_PAYOUT_CAD ? (
          <p className="mt-2 text-sm text-danger">
            Amount must be at least {formatMoney(MIN_PAYOUT_CAD, snap.currency)}.
          </p>
        ) : null}
        {n > snap.impliedBalance ? (
          <p className="mt-2 text-sm text-danger">
            Exceeds available ledger balance (
            {formatMoney(snap.impliedBalance, snap.currency)}).
          </p>
        ) : null}

        <label className="mt-5 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={confirm}
            onChange={(e) => setConfirm(e.target.checked)}
            className="mt-1"
          />
          <span className="text-sm text-forest">
            I confirm the destination account ••{bank.last4} ({bank.institution}{" "}
            — mock) and accept the fee shown above.
          </span>
        </label>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            variant="primary"
            onClick={submit}
            disabled={!canSubmit}
          >
            Submit payout request
          </Button>
          <Button asChild variant="outline">
            <Link href="/earnings/bank">Review bank account</Link>
          </Button>
        </div>
      </Card>

      <Card className="h-fit p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
          Available (mock)
        </p>
        <p className="mt-2 font-serif text-2xl text-forest">
          {formatMoney(snap.impliedBalance, snap.currency)}
        </p>
        <p className="mt-2 text-xs text-stone">
          Pending: {formatMoney(snap.pendingEarnings, snap.currency)} · Cleared:{" "}
          {formatMoney(snap.clearedBalance, snap.currency)}
        </p>
      </Card>
    </div>
  );
}
