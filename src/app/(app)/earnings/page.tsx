"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Landmark, TrendingUp, Wallet } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  formatMoney,
  last7DayBars,
  ledgerInPeriod,
  walletSnapshot,
  workerPaidOutTotal,
  workerTipsTotal,
} from "@/lib/mock/earnings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function EarningsOverviewPage() {
  const { persona, user } = useAuth();
  if (!persona || !user) return null;

  if (persona === "worker") {
    return <WorkerOverview userId={user.id} />;
  }

  const snap = walletSnapshot(persona, user.id);
  const periods = ["today", "week", "month", "ytd"] as const;
  const chips = periods.map((k) => ({
    key: k,
    label:
      k === "today"
        ? "Today"
        : k === "week"
          ? "7 days"
          : k === "month"
            ? "30 days"
            : "YTD",
    ...ledgerInPeriod(persona, user.id, k),
  }));
  const bars = last7DayBars(persona, user.id);
  const maxBar = Math.max(1, ...bars.map((b) => Math.abs(b.net)));

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
                Wallet balance (mock ledger)
              </p>
              <p className="mt-2 font-serif text-4xl text-forest">
                {formatMoney(snap.impliedBalance, snap.currency)}
              </p>
              <p className="mt-1 text-sm text-stone">
                Running sum of earnings, tips, deductions, and payouts in the
                mock layer.
              </p>
            </div>
            <Badge tone="gold">Tier · {snap.tierLabel}</Badge>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Stat
              label="Pending earnings (FR-8.9)"
              value={formatMoney(snap.pendingEarnings, snap.currency)}
              hint="Awaiting customer confirm / clearing"
            />
            <Stat
              label="Cleared & held"
              value={formatMoney(snap.clearedBalance, snap.currency)}
              hint="Eligible for payout once policy timers pass"
            />
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
              Quick actions
            </p>
            <ul className="mt-3 space-y-2 text-[13px]">
              {can(persona, "earnings.requestPayout") ? (
                <>
                  <li>
                    <Link
                      href="/earnings/payout"
                      className="inline-flex items-center gap-1 font-semibold text-forest hover:text-gold"
                    >
                      Request payout <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/earnings/bank"
                      className="inline-flex items-center gap-1 font-semibold text-forest hover:text-gold"
                    >
                      Bank account <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                </>
              ) : null}
              <li>
                <Link
                  href="/earnings/transactions"
                  className="inline-flex items-center gap-1 font-semibold text-forest hover:text-gold"
                >
                  All transactions <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              {can(persona, "earnings.viewCompany") ? (
                <li>
                  <Link
                    href="/earnings/company"
                    className="inline-flex items-center gap-1 font-semibold text-forest hover:text-gold"
                  >
                    Company dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
          <Landmark className="mt-4 h-8 w-8 text-mid opacity-40" aria-hidden />
        </Card>
      </div>

      <Card className="p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
          Period chips (FR-8.1, FR-8.3)
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <div
              key={c.key}
              className="rounded-xl border border-sand/70 bg-warm/50 px-4 py-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-mid">
                {c.label}
              </p>
              <p className="mt-1 font-semibold text-forest">
                {formatMoney(c.net, snap.currency)} net
              </p>
              <p className="text-[11px] text-stone">
                +{formatMoney(c.grossIn, snap.currency)} / −
                {formatMoney(c.outflow, snap.currency)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-mid" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Last 7 days (mock spark bars)
          </p>
        </div>
        <div className="mt-4 flex h-28 items-end gap-2">
          {bars.map((b) => (
            <div key={b.label} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full max-w-[40px] rounded-t-md bg-leaf/40"
                style={{
                  height: `${Math.max(8, (Math.abs(b.net) / maxBar) * 100)}%`,
                }}
                title={`${b.label}: ${formatMoney(b.net, snap.currency)}`}
              />
              <span className="text-[10px] text-stone">{b.label}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-sand/60 bg-cream px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mid">
        {label}
      </p>
      <p className="mt-1 font-serif text-xl text-forest">{value}</p>
      <p className="mt-1 text-[11px] text-stone">{hint}</p>
    </div>
  );
}

function WorkerOverview({ userId }: { userId: string }) {
  const tips = workerTipsTotal(userId);
  const paid = workerPaidOutTotal(userId);

  return (
    <div className="flex flex-col gap-5">
      <Card className="border-leaf/30 bg-leaf/5 p-6">
        <div className="flex items-start gap-3">
          <Wallet className="h-6 w-6 shrink-0 text-[#2f5c12]" />
          <div>
            <p className="font-semibold text-forest">Paid by your company</p>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Your employer runs payroll — Servygo shows job-linked earnings and
              tips for transparency. You don&apos;t request platform payouts
              here (FR-8 worker model).
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Tips (platform → you)
          </p>
          <p className="mt-2 font-serif text-3xl text-forest">
            {formatMoney(tips, "CAD")}
          </p>
          <p className="mt-1 text-xs text-stone">
            Customer tips route directly to you in the mock ledger.
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Paid-out job total
          </p>
          <p className="mt-2 font-serif text-3xl text-forest">
            {formatMoney(paid, "CAD")}
          </p>
          <p className="mt-1 text-xs text-stone">
            Net from completed jobs marked paid-out in mock data.
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="primary">
          <Link href="/earnings/transactions">View transactions</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/earnings/read-only">Team earnings info</Link>
        </Button>
      </div>
    </div>
  );
}
