"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Briefcase, Coins, Info } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  formatMoney,
  workerPaidOutTotal,
  workerTipsTotal,
} from "@/lib/mock/earnings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Worker-focused explainer (FR-8.8). Other personas are redirected — the
 * main overview already covers their wallet.
 */
export default function WorkerReadOnlyEarningsPage() {
  const { persona, user } = useAuth();
  if (!persona || !user) return null;
  if (persona !== "worker") notFound();

  const tips = workerTipsTotal(user.id);
  const paid = workerPaidOutTotal(user.id);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-6">
        <div className="flex items-start gap-3">
          <Info className="h-6 w-6 shrink-0 text-gold" />
          <div>
            <h2 className="font-serif text-xl text-forest">
              How team earnings work
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Your employer processes payroll on their schedule. Servygo shows
              job-level earnings and tips so you can reconcile work you&apos;ve
              completed. Platform payouts and bank account management are only
              available to independent pros and company admins.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <Coins className="h-5 w-5 text-mid" />
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Tips to you
          </p>
          <p className="mt-1 font-serif text-3xl text-forest">
            {formatMoney(tips, "CAD")}
          </p>
        </Card>
        <Card className="p-5">
          <Briefcase className="h-5 w-5 text-mid" />
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Paid-out jobs (mock)
          </p>
          <p className="mt-1 font-serif text-3xl text-forest">
            {formatMoney(paid, "CAD")}
          </p>
        </Card>
      </div>

      <Button asChild variant="primary">
        <Link href="/earnings/transactions">View full transaction list</Link>
      </Button>
    </div>
  );
}
