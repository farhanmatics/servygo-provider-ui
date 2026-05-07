"use client";

import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BankForm } from "@/components/onboarding/bank-form";
import { StepNav } from "@/components/onboarding/step-nav";
import { useIndividualRegistration } from "@/lib/onboarding/registration-provider";

export default function IndividualPayoutStep() {
  const { draft, patch } = useIndividualRegistration();
  const p = draft.payout ?? {};
  const skipped = !!p.skipped;

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 5 · Payout setup
          <span className="ml-2 rounded-full bg-warm px-2 py-0.5 text-[11px] font-medium text-stone">
            Optional
          </span>
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          You can take jobs without banking details — we&apos;ll just hold
          earnings until they&apos;re added. Most pros finish this now.
        </p>
      </header>

      {skipped ? (
        <div className="flex items-start gap-3 rounded-xl border border-sand bg-warm/50 p-4 text-[13px]">
          <Wallet className="mt-0.5 h-4 w-4 flex-none text-mid" />
          <div className="flex-1">
            <p className="font-semibold text-forest">
              You&apos;ve chosen to skip payouts for now.
            </p>
            <p className="mt-0.5 text-[12.5px] leading-[1.55] text-stone">
              Add banking later from{" "}
              <span className="font-medium text-forest">
                Settings → Payouts
              </span>
              . Earnings will accumulate in your wallet until then.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="subtle"
            onClick={() =>
              patch({ payout: { ...p, skipped: false } })
            }
          >
            Add now
          </Button>
        </div>
      ) : (
        <>
          <BankForm
            value={p}
            onChange={(next) => patch({ payout: { ...next, skipped: false } })}
          />
          <div className="flex items-center justify-end border-t border-sand/60 pt-4">
            <Button
              type="button"
              size="sm"
              variant="link"
              onClick={() =>
                patch({
                  payout: {
                    ...p,
                    accountHolderName: undefined,
                    institutionNumber: undefined,
                    transitNumber: undefined,
                    accountLast4: undefined,
                    skipped: true,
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
