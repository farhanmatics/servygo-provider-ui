"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  formatMoney,
  ledgerForUser,
  type LedgerKind,
} from "@/lib/mock/earnings";
import { findJobById } from "@/lib/mock/jobs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { Input } from "@/components/ui/input";

const SEGMENTS: Array<{ value: LedgerKind | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "earning", label: "Earnings" },
  { value: "payout", label: "Payouts" },
  { value: "deduction", label: "Deductions" },
  { value: "tip", label: "Tips" },
];

export default function EarningsTransactionsPage() {
  const { persona, user } = useAuth();
  const [segment, setSegment] = React.useState<LedgerKind | "all">("all");
  const [jobFilter, setJobFilter] = React.useState("");
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  let rows = ledgerForUser(persona, user.id);
  if (segment !== "all") rows = rows.filter((r) => r.kind === segment);
  const q = jobFilter.trim().toLowerCase();
  if (q) {
    rows = rows.filter((r) => {
      if (r.jobId?.toLowerCase().includes(q)) return true;
      if (!r.jobId) return false;
      const job = findJobById(r.jobId);
      return job?.title.toLowerCase().includes(q) ?? false;
    });
  }

  const grouped = (() => {
    const map = new Map<string, typeof rows>();
    for (const r of rows) {
      const month = r.occurredAt.slice(0, 7);
      if (!map.has(month)) map.set(month, []);
      map.get(month)!.push(r);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  })();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Segmented
          ariaLabel="Transaction type"
          items={SEGMENTS.map((s) => ({ value: s.value, label: s.label }))}
          value={segment}
          onChange={(v) => setSegment(v as LedgerKind | "all")}
        />
        <Input
          placeholder="Filter by job id or title…"
          value={jobFilter}
          onChange={(e) => setJobFilter(e.target.value)}
          className="max-w-xs"
          aria-label="Filter by job"
        />
      </div>

      {grouped.length === 0 ? (
        <Card className="p-8 text-center text-stone">
          No transactions match your filters.
        </Card>
      ) : (
        grouped.map(([month, list]) => (
          <section key={month}>
            <h2 className="mb-2 text-sm font-semibold text-forest">
              {formatMonth(month)}
            </h2>
            <ul className="flex flex-col gap-2">
              {list.map((r) => (
                <li key={r.id}>
                  <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="font-medium text-forest">{r.label}</p>
                      <p className="text-[11px] text-stone">
                        {new Date(r.occurredAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                        {r.jobId ? (
                          <>
                            {" · "}
                            <Link
                              href={`/earnings/jobs/${r.jobId}`}
                              className="font-semibold text-forest underline"
                            >
                              Job detail
                            </Link>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={toneForKind(r.kind)}>{r.kind}</Badge>
                      <span
                        className={`font-serif text-lg tabular-nums ${
                          r.amount >= 0 ? "text-[#0a7a0a]" : "text-danger"
                        }`}
                      >
                        {r.amount >= 0 ? "+" : ""}
                        {formatMoney(r.amount, r.currency)}
                      </span>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function formatMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function toneForKind(
  k: LedgerKind
): "forest" | "gold" | "sand" | "danger" | "success" {
  switch (k) {
    case "earning":
      return "forest";
    case "tip":
      return "gold";
    case "payout":
      return "sand";
    case "deduction":
      return "danger";
    default:
      return "success";
  }
}
