"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { jobEarningsBreakdown, formatMoney } from "@/lib/mock/earnings";
import { findJobById } from "@/lib/mock/jobs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function EarningsJobDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { user } = useAuth();
  if (!id || !user) return null;

  const breakdown = jobEarningsBreakdown(id, user.id);
  const job = findJobById(id);
  if (!job || !breakdown) notFound();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
            Per-job breakdown (FR-8.4)
          </p>
          <h2 className="mt-1 font-serif text-2xl text-forest">{job.title}</h2>
          <p className="text-sm text-stone">{job.id}</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/earnings/transactions">Back to transactions</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Gross" value={formatMoney(breakdown.gross, "CAD")} />
        <Stat
          label="Platform fees"
          value={formatMoney(breakdown.fees, "CAD")}
        />
        <Stat label="Tips" value={formatMoney(breakdown.tips, "CAD")} />
        <Stat label="Net (excl. tips in row)" value={formatMoney(breakdown.net, "CAD")} />
      </div>

      <Card className="p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
          Ledger lines
        </p>
        <ul className="mt-3 divide-y divide-sand/60">
          {breakdown.entries.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <div>
                <p className="font-medium text-forest">{e.id}</p>
                <p className="text-[11px] text-stone">
                  {new Date(e.earnedAt).toLocaleDateString()} · {e.status}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="sand">{e.status}</Badge>
                <span className="text-sm font-semibold text-forest">
                  {formatMoney(e.net, e.currency)} net
                  {e.tip ? ` + ${formatMoney(e.tip, e.currency)} tip` : ""}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mid">
        {label}
      </p>
      <p className="mt-1 font-serif text-xl text-forest">{value}</p>
    </Card>
  );
}
