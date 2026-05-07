"use client";

import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { BankForm } from "@/components/onboarding/bank-form";
import { StepNav } from "@/components/onboarding/step-nav";
import { useOrganizationRegistration } from "@/lib/onboarding/registration-provider";

export default function OrgPayoutStep() {
  const { draft, patch } = useOrganizationRegistration();
  const p = draft.payout ?? {};
  const skipped = !!p.skipped;
  const commission = p.commissionPct ?? 70;

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 5 · Payouts &amp; commission
          <span className="ml-2 rounded-full bg-warm px-2 py-0.5 text-[11px] font-medium text-stone">
            Optional
          </span>
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Company-level bank account + default split between the org and
          its workers. You can override per-worker later.
        </p>
      </header>

      {skipped ? (
        <div className="flex items-start gap-3 rounded-xl border border-sand bg-warm/50 p-4 text-[13px]">
          <Wallet className="mt-0.5 h-4 w-4 flex-none text-mid" />
          <div className="flex-1">
            <p className="font-semibold text-forest">
              Payouts skipped for now.
            </p>
            <p className="mt-0.5 text-[12.5px] leading-[1.55] text-stone">
              Earnings accumulate in your wallet. Add banking from{" "}
              <span className="font-medium text-forest">
                Settings → Payouts
              </span>{" "}
              before your first completed job to release funds.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="subtle"
            onClick={() => patch({ payout: { ...p, skipped: false } })}
          >
            Add now
          </Button>
        </div>
      ) : (
        <>
          <BankForm
            value={p}
            onChange={(next) =>
              patch({
                payout: { ...p, ...next, skipped: false },
              })
            }
          />

          <div className="rounded-xl border border-sand bg-warm/40 p-5">
            <div className="mb-2 flex items-center justify-between">
              <Field
                label="Worker split"
                hint="Percentage of each job's payout that goes to the worker who completed it."
                className="min-w-0"
              >
                <div />
              </Field>
              <span className="text-[14px] font-semibold text-forest">
                {commission}%{" "}
                <span className="font-normal text-stone">worker</span>
                {" · "}
                <span className="font-normal text-stone">
                  {100 - commission}% org
                </span>
              </span>
            </div>
            <input
              aria-label="Default worker commission percentage"
              type="range"
              min={50}
              max={90}
              step={5}
              value={commission}
              onChange={(e) =>
                patch({
                  payout: {
                    ...p,
                    skipped: false,
                    commissionPct: Number(e.target.value),
                  },
                })
              }
              className="w-full accent-[color:var(--color-gold)]"
            />
          </div>

          <Field
            label="Account holder override"
            hint="Leave blank to use the legal business name."
          >
            <Input
              value={p.accountHolderName ?? ""}
              onChange={(e) =>
                patch({
                  payout: {
                    ...p,
                    skipped: false,
                    accountHolderName: e.target.value,
                  },
                })
              }
              placeholder="Cedar & Oak Services Ltd."
            />
          </Field>

          <div className="flex items-center justify-end border-t border-sand/60 pt-4">
            <Button
              type="button"
              size="sm"
              variant="link"
              onClick={() =>
                patch({
                  payout: {
                    ...p,
                    skipped: true,
                    accountHolderName: undefined,
                    institutionNumber: undefined,
                    transitNumber: undefined,
                    accountLast4: undefined,
                  },
                })
              }
            >
              Skip for now
            </Button>
          </div>
        </>
      )}

      <StepNav />
    </Card>
  );
}
